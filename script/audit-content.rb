require 'yaml'
require 'json'
require 'date'
require 'pathname'

module VoyageAudit
  COLLECTIONS = %w[campaign characters locations adventures items rules adversaries environments encounters].freeze
  EMBEDDABLE = %w[campaign characters locations items rules adversaries environments].freeze
  ID = /\A[a-z0-9]+(?:-[a-z0-9]+)*\z/
  class Audit
    attr_reader :errors, :warnings, :docs, :references
    def initialize(root)
      @root = Pathname.new(root)
      @errors, @warnings, @docs, @references = [], [], [], []
      @index = {}
    end
    def error(path, msg); @errors << "#{path}: #{msg}"; end
    def warn(path, msg); @warnings << "#{path}: #{msg}"; end
    def string?(v); v.is_a?(String) && !v.strip.empty?; end
    def integer?(v, min=0, max=nil); v.is_a?(Integer) && v >= min && (!max || v <= max); end
    def array?(v); v.is_a?(Array); end
    def read_docs
      COLLECTIONS.each do |collection|
        Dir.glob(@root.join("_#{collection}/**/*.{md,markdown}").to_s).sort.each do |file|
          path = Pathname.new(file).relative_path_from(@root).to_s
          begin
            text = File.read(file, encoding: 'UTF-8')
            match = text.match(/\A(?:\uFEFF)?---[ \t]*\r?\n(.*?)^---[ \t]*\r?(?:\n|\z)(.*)\z/m)
            unless match
              error(path, 'Missing YAML front matter'); next
            end
            meta = YAML.safe_load(match[1], permitted_classes: [Date, Time], aliases: false)
            unless meta.is_a?(Hash)
              error(path, 'Front matter must be a mapping'); next
            end
            doc = {path: path, collection: collection, meta: meta, body: match[2]}
            @docs << doc
            id = meta['entry_id']
            if id
              if !id.is_a?(String) || !ID.match?(id)
                error(path, 'entry_id must be a lowercase hyphenated identifier')
              else
                key = [collection, id]
                if @index.key?(key)
                  error(path, "Duplicate entry_id #{id}; also in #{@index[key][:path]}")
                else
                  @index[key] = doc
                end
              end
            elsif %w[adversaries environments encounters].include?(collection)
              error(path, 'entry_id is required')
            else
              warn(path, 'No entry_id; cannot be referenced by includes') if EMBEDDABLE.include?(collection)
            end
          rescue StandardError => e
            error(path, "Cannot parse: #{e.message}")
          end
        end
      end
    end
    def ref(path, collection, id, kind)
      unless id.is_a?(String) && ID.match?(id)
        error(path, "Invalid #{kind} reference ID: #{id.inspect}"); return
      end
      @references << {source: path, collection: collection, id: id, kind: kind}
      error(path, "Unresolved #{kind}: #{collection}/#{id}") unless @index.key?([collection,id])
    end
    def validate_doc(d)
      p,c,m = d.values_at(:path,:collection,:meta)
      error(p,'title must be a nonempty string') unless string?(m['title'])
      %w[summary image image_alt overview duration].each do |k|
        error(p,"#{k} must be a string") if m.key?(k) && !m[k].is_a?(String)
      end
      if string?(m['image'])
        image = m['image']
        if !image.start_with?('/assets/images/') || image.split('/').include?('..')
          error(p,'image must be a site-relative /assets/images/ path')
        elsif !@root.join(image.delete_prefix('/')).file?
          error(p,"Artwork missing: #{image}")
        end
        warn(p,'Artwork has no image_alt') unless string?(m['image_alt'])
      end
      if m.key?('party_size') && !(integer?(m['party_size'],1) || (c=='adventures' && string?(m['party_size'])))
        error(p,'party_size must be a positive integer (or descriptive string on adventures)')
      end
      if %w[adversaries environments].include?(c) || m.key?('tier')
        error(p,'tier must be an integer from 1 to 4') unless integer?(m['tier'],1,4)
      end
      if %w[adversaries environments].include?(c)
        error(p,'role must be a nonempty string') unless string?(m['role'])
        error(p,'difficulty must be a nonnegative integer') unless integer?(m['difficulty'])
        if m.key?('features')
          if !array?(m['features'])
            error(p,'features must be an array')
          else
            m['features'].each_with_index do |f,i|
              error(p,"Feature #{i+1} needs name, type and text strings") unless f.is_a?(Hash) && %w[name type text].all?{|k| string?(f[k])}
            end
          end
        end
        %w[experiences impulses].each do |k|
          error(p,"#{k} must be an array of strings") if m.key?(k) && !(array?(m[k]) && m[k].all?{|v| string?(v)})
        end
      end
      if c=='adversaries'
        error(p,'hp must be a positive integer') unless integer?(m['hp'],1)
        error(p,'stress must be a nonnegative integer') unless integer?(m['stress'])
        if m.key?('thresholds')
          t=m['thresholds']
          error(p,'thresholds must be two positive integers in ascending order') unless array?(t) && t.size==2 && t.all?{|v| integer?(v,1)} && t[0]<=t[1]
        end
        if m.key?('attack') && !(m['attack'].is_a?(Integer) || (m['attack'].is_a?(String) && /\A[+-]?\d+\z/.match?(m['attack'])))
          error(p,'attack must be a signed integer or integer string')
        end
        if m.key?('damage_dice')
          match = m['damage_dice'].is_a?(String) && m['damage_dice'].match(/\A(\d+)d(\d+)(?:\s*[+-]\s*(\d+))?\z/i)
          error(p,'damage_dice must be a supported dice expression (1–100 dice, 2–1000 sides, modifier up to 10000)') unless match && (1..100).cover?(match[1].to_i) && (2..1000).cover?(match[2].to_i) && match[3].to_i<=10000
        end
        error(p,'battle_points must be a nonnegative integer') if m.key?('battle_points') && !integer?(m['battle_points'])
        warn(p,'No battle_points; roster budget cannot be calculated') unless m.key?('battle_points')
      elsif c=='encounters'
        groups=m.fetch('adversaries',[])
        if !array?(groups)
          error(p,'adversaries must be an array')
        else
          seen=[]
          groups.each do |g|
            unless g.is_a?(Hash)
              error(p,'Each adversary group must be a mapping'); next
            end
            ref(p,'adversaries',g['id'],'roster')
            error(p,"Duplicate roster group #{g['id']}") if seen.include?(g['id'])
            seen << g['id']
            error(p,'Roster count must be an integer from 1 to 100') unless integer?(g.fetch('count',1),1,100)
          end
        end
        env=m.fetch('environments',[])
        if array?(env)
          env.each{|id| ref(p,'environments',id,'environment')}
          error(p,'Duplicate environment IDs') unless env.uniq.size==env.size
        else
          error(p,'environments must be an array')
        end
      end
      if m.key?('adventure_ids')
        ids=m['adventure_ids']
        if array?(ids)
          ids.each{|id| ref(p,'adventures',id,'adventure association')}
          error(p,'Duplicate adventure associations') unless ids.uniq.size==ids.size
        else
          error(p,'adventure_ids must be an array')
        end
      elsif %w[characters locations items adversaries environments encounters].include?(c)
        warn(p,'No associated adventures declared')
      end
      validate_includes(d)
    end
    def validate_includes(d)
      p,c,body=d.values_at(:path,:collection,:body)
      depth=0; fence=nil; encounter_ids=[]
      body.each_line.with_index(1) do |line,n|
        if (f=line.match(/\A\s{0,3}(\x60{3,}|~{3,})/))
          marker=f[1]
          if fence.nil?; fence=marker
          elsif marker[0]==fence[0] && marker.length>=fence.length; fence=nil; end
          next
        end
        next if fence
        line.scan(/\{%-?\s*include\s+(entry\.html|encounter\.html|spoiler-start\.html|spoiler-end\.html)\b(.*?)\s*-?%\}/) do |template,args|
          loc="#{p} (body line #{n})"
          params=args.scan(/(\w+)\s*=\s*(?:"([^"]*)"|'([^']*)')/).to_h{|k,a,b| [k,a||b]}
          case template
          when 'entry.html'
            unless EMBEDDABLE.include?(params['collection'])
              error(loc,'Entry include requires a supported literal collection'); next
            end
            ref(loc,params['collection'],params['id'],'entry include')
            error(loc,'mode must be summary or omitted') if params.key?('mode') && params['mode']!='summary'
          when 'encounter.html'
            ref(loc,'encounters',params['id'],'encounter include')
            error(loc,'Encounter ID included more than once on this page') if encounter_ids.include?(params['id'])
            encounter_ids << params['id']
          when 'spoiler-start.html'
            error(loc,'Nested spoiler panels are unsupported') if depth>0
            depth+=1
          when 'spoiler-end.html'
            if depth==0; error(loc,'Spoiler end without matching start'); else; depth-=1; end
          end
          warn(loc,'Nested includes are not evaluated when this entry is embedded') if EMBEDDABLE.include?(c)
        end
      end
      error(p,'Unclosed spoiler panel') if depth>0
    end
    def run
      read_docs
      @docs.each{|d| validate_doc(d)}
      @index.each do |(collection,id),doc|
        warn(doc[:path],"No incoming include or roster references to #{collection}/#{id}") unless @references.any?{|r| r[:collection]==collection && r[:id]==id}
      end
      self
    end
    def report
      {documents: @docs.size, references: @references.size, errors: @errors, warnings: @warnings, links: @references}
    end
  end
end

if $PROGRAM_NAME == __FILE__
  audit=VoyageAudit::Audit.new(File.expand_path('..',__dir__)).run
  if ARGV.include?('--json')
    puts JSON.pretty_generate(audit.report)
  else
    puts "Content audit: #{audit.docs.size} documents, #{audit.references.size} references"
    audit.errors.each{|e| puts "ERROR: #{e}"}
    audit.warnings.each{|w| puts "WARNING: #{w}"}
    puts "#{audit.errors.size} errors, #{audit.warnings.size} warnings"
  end
  exit(audit.errors.empty? ? 0 : 1)
end
