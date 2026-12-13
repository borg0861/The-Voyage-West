require 'minitest/autorun'
require 'tmpdir'
require 'fileutils'
require_relative 'audit-content'
class AuditTest < Minitest::Test
  def with_site
    Dir.mktmpdir do |root|
      @root=root
      yield
    end
  end
  def doc(collection,name,meta,body='')
    dir=File.join(@root,"_#{collection}")
    FileUtils.mkdir_p(dir)
    File.write(File.join(dir,"#{name}.md"),"#{meta.to_yaml}---\n\n#{body}\n")
  end
  def guard
    {'title'=>'Guard','entry_id'=>'guard','tier'=>1,'role'=>'Standard','difficulty'=>12,'thresholds'=>[5,10],'hp'=>4,'stress'=>0,'attack'=>'+1','damage_dice'=>'1d6+2','battle_points'=>2}
  end
  def audit; VoyageAudit::Audit.new(@root).run; end
  def test_valid_roster_and_includes
    with_site do
      doc('adversaries','guard',guard)
      doc('encounters','fight',{'title'=>'Fight','entry_id'=>'fight','adversaries'=>[{'id'=>'guard','count'=>3}]})
      doc('adventures','test',{'title'=>'Test'},%q({% include encounter.html id="fight" %}))
      assert_empty audit.errors
      assert_equal 2,audit.references.size
    end
  end
  def test_invalid_and_duplicate
    with_site do
      doc('adversaries','guard',guard.merge('hp'=>-1,'thresholds'=>[10,5]))
      doc('adversaries','other',guard)
      doc('encounters','fight',{'title'=>'Fight','entry_id'=>'fight','adversaries'=>[{'id'=>'missing','count'=>0}]})
      errors=audit.errors.join("\n")
      %w[Duplicate hp thresholds Unresolved count].each{|s| assert_includes errors,s}
    end
  end
  def test_spoilers_and_code_fences
    with_site do
      doc('adventures','test',{'title'=>'Test'},"~~~liquid\n{% include encounter.html id=\"ignored\" %}\n~~~\n{% include spoiler-start.html %}\n")
      assert_equal 1,audit.errors.size
      assert_includes audit.errors.first,'Unclosed spoiler'
    end
  end
  def test_duplicate_encounter_and_bad_art
    with_site do
      doc('encounters','fight',{'title'=>'Fight','entry_id'=>'fight'})
      doc('adventures','test',{'title'=>'Test','image'=>'/assets/images/missing.webp'},%q({% include encounter.html id="fight" %})+"\n"+%q({% include encounter.html id="fight" %}))
      assert_includes audit.errors.join("\n"),'Artwork missing'
      assert_includes audit.errors.join("\n"),'more than once'
    end
  end
end
