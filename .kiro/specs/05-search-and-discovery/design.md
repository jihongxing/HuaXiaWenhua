# Sprint 4: 搜索与发现 - 设计文档

## 后端模块设计

### Search 模块

```
src/modules/search/
├── search.module.ts
├── search.controller.ts
├── search.service.ts
├── elasticsearch.service.ts
├── dto/
│   ├── search.dto.ts
│   └── suggestion.dto.ts
└── interfaces/
    └── search-result.interface.ts
```

## ElasticSearch 索引设计

### 条目索引 (entries)

```json
{
  "settings": {
    "number_of_shards": 1,
    "number_of_replicas": 0,
    "analysis": {
      "analyzer": {
        "ik_max_word": {
          "type": "custom",
          "tokenizer": "ik_max_word",
          "filter": ["lowercase"]
        },
        "ik_smart": {
          "type": "custom",
          "tokenizer": "ik_smart",
          "filter": ["lowercase"]
        }
      }
    }
  },
  "mappings": {
    "properties": {
      "id": { "type": "long" },
      "title": {
        "type": "text",
        "analyzer": "ik_max_word",
        "search_analyzer": "ik_smart",
        "fields": {
          "keyword": { "type": "keyword" }
        }
      },
      "aliases": {
        "type": "text",
        "analyzer": "ik_max_word"
      },
      "summary": {
        "type": "text",
        "analyzer": "ik_max_word"
      },
      "description": {
        "type": "text",
        "analyzer": "ik_max_word"
      },
      "solar_term_id": { "type": "integer" },
      "solar_term_name": { "type": "keyword" },
      "province_id": { "type": "long" },
      "province_name": { "type": "keyword" },
      "city_id": { "type": "long" },
      "city_name": { "type": "keyword" },
      "county_id": { "type": "long" },
      "county_name": { "type": "keyword" },
      "region_path": { "type": "keyword" },
      "category_id": { "type": "integer" },
      "category_name": { "type": "keyword" },
      "sub_category_id": { "type": "integer" },
      "heritage_status": { "type": "keyword" },
      "protection_level": { "type": "keyword" },
      "tags": { "type": "keyword" },
      "location": { "type": "geo_point" },
      "heat_score": { "type": "integer" },
      "approval_rate": { "type": "float" },
      "view_count": { "type": "integer" },
      "cover_image_url": { "type": "keyword", "index": false },
      "author_id": { "type": "long" },
      "author_nickname": { "type": "keyword" },
      "published_at": { "type": "date" },
      "created_at": { "type": "date" }
    }
  }
}
```

## 搜索服务设计

```typescript
@Injectable()
export class SearchService {
  constructor(
    private readonly elasticsearchService: ElasticsearchService,
  ) {}

  async search(params: SearchDto): Promise<SearchResult> {
    const {
      keyword,
      solarTermId,
      provinceId,
      cityId,
      countyId,
      categoryId,
      heritageStatus,
      protectionLevel,
      sortBy = 'relevance',
      page = 1,
      pageSize = 20,
    } = params;

    const must: any[] = [];
    const filter: any[] = [];

    // 关键词搜索
    if (keyword) {
      must.push({
        multi_match: {
          query: keyword,
          fields: ['title^3', 'aliases^2', 'summary^2', 'description', 'tags'],
          type: 'best_fields',
          fuzziness: 'AUTO',
        },
      });
    }

    // 筛选条件
    if (solarTermId) filter.push({ term: { solar_term_id: solarTermId } });
    if (provinceId) filter.push({ term: { province_id: provinceId } });
    if (cityId) filter.push({ term: { city_id: cityId } });
    if (countyId) filter.push({ term: { county_id: countyId } });
    if (categoryId) filter.push({ term: { category_id: categoryId } });
    if (heritageStatus) filter.push({ term: { heritage_status: heritageStatus } });
    if (protectionLevel) filter.push({ term: { protection_level: protectionLevel } });

    // 排序
    const sort = this.buildSort(sortBy, !!keyword);

    const result = await this.elasticsearchService.search({
      index: 'entries',
      body: {
        query: {
          bool: {
            must: must.length > 0 ? must : [{ match_all: {} }],
            filter,
          },
        },
        sort,
        from: (page - 1) * pageSize,
        size: pageSize,
        highlight: {
          pre_tags: ['<em>'],
          post_tags: ['</em>'],
          fields: {
            title: { number_of_fragments: 0 },
            summary: { number_of_fragments: 1, fragment_size: 150 },
            description: { number_of_fragments: 1, fragment_size: 150 },
          },
        },
        aggs: {
          by_solar_term: { terms: { field: 'solar_term_name', size: 24 } },
          by_province: { terms: { field: 'province_name', size: 34 } },
          by_category: { terms: { field: 'category_name', size: 10 } },
          by_heritage_status: { terms: { field: 'heritage_status' } },
        },
      },
    });

    return this.formatSearchResult(result, page, pageSize);
  }

  async getSuggestions(keyword: string, limit: number = 10): Promise<Suggestion[]> {
    const result = await this.elasticsearchService.search({
      index: 'entries',
      body: {
        query: {
          bool: {
            should: [
              { prefix: { 'title.keyword': keyword } },
              { match: { title: keyword } },
              { match: { solar_term_name: keyword } },
              { match: { province_name: keyword } },
            ],
          },
        },
        size: limit,
        _source: ['id', 'title', 'solar_term_name', 'province_name'],
      },
    });

    return this.formatSuggestions(result);
  }

  async getAggregations(): Promise<Aggregations> {
    const result = await this.elasticsearchService.search({
      index: 'entries',
      body: {
        size: 0,
        aggs: {
          total: { value_count: { field: 'id' } },
          by_solar_term: {
            terms: { field: 'solar_term_name', size: 24 },
          },
          by_province: {
            terms: { field: 'province_name', size: 34 },
          },
          by_category: {
            terms: { field: 'category_name', size: 10 },
          },
          by_heritage_status: {
            terms: { field: 'heritage_status' },
          },
        },
      },
    });

    return this.formatAggregations(result);
  }

  // 附近条目搜索
  async getNearbyEntries(
    latitude: number,
    longitude: number,
    radius: number = 50,
    limit: number = 10,
  ): Promise<NearbyEntry[]> {
    const result = await this.elasticsearchService.search({
      index: 'entries',
      body: {
        query: {
          bool: {
            filter: {
              geo_distance: {
                distance: `${radius}km`,
                location: { lat: latitude, lon: longitude },
              },
            },
          },
        },
        sort: [
          {
            _geo_distance: {
              location: { lat: latitude, lon: longitude },
              order: 'asc',
              unit: 'km',
            },
          },
        ],
        size: limit,
      },
    });

    return this.formatNearbyResult(result);
  }

  private buildSort(sortBy: string, hasKeyword: boolean): any[] {
    switch (sortBy) {
      case 'heat':
        return [{ heat_score: 'desc' }];
      case 'approval':
        return [{ approval_rate: 'desc' }];
      case 'newest':
        return [{ published_at: 'desc' }];
      case 'views':
        return [{ view_count: 'desc' }];
      case 'relevance':
      default:
        return hasKeyword ? [{ _score: 'desc' }] : [{ heat_score: 'desc' }];
    }
  }
}
```

## 数据同步设计

```typescript
@Injectable()
export class ElasticsearchSyncService {
  constructor(
    private readonly elasticsearchService: ElasticsearchService,
    @InjectRepository(Entry)
    private readonly entryRepository: Repository<Entry>,
  ) {}

  // 同步单个条目
  async syncEntry(entryId: number): Promise<void> {
    const entry = await this.entryRepository.findOne({
      where: { id: entryId },
      relations: ['solarTerm', 'category', 'author'],
    });

    if (!entry || entry.reviewStatus !== 'approved') {
      await this.deleteEntry(entryId);
      return;
    }

    await this.elasticsearchService.index({
      index: 'entries',
      id: String(entryId),
      body: this.mapEntryToDocument(entry),
    });
  }

  // 删除条目
  async deleteEntry(entryId: number): Promise<void> {
    try {
      await this.elasticsearchService.delete({
        index: 'entries',
        id: String(entryId),
      });
    } catch (error) {
      // 忽略不存在的文档
    }
  }

  // 全量同步
  async syncAll(): Promise<void> {
    const entries = await this.entryRepository.find({
      where: { reviewStatus: 'approved' },
      relations: ['solarTerm', 'category', 'author'],
    });

    const body = entries.flatMap((entry) => [
      { index: { _index: 'entries', _id: String(entry.id) } },
      this.mapEntryToDocument(entry),
    ]);

    await this.elasticsearchService.bulk({ body });
  }

  private mapEntryToDocument(entry: Entry): object {
    return {
      id: entry.id,
      title: entry.title,
      aliases: entry.aliases,
      summary: entry.summary,
      description: entry.description,
      solar_term_id: entry.solarTermId,
      solar_term_name: entry.solarTerm?.name,
      province_id: entry.provinceId,
      province_name: entry.regionPath?.split('/')[0],
      city_id: entry.cityId,
      city_name: entry.regionPath?.split('/')[1],
      county_id: entry.countyId,
      county_name: entry.regionPath?.split('/')[2],
      region_path: entry.regionPath,
      category_id: entry.categoryId,
      category_name: entry.category?.name,
      heritage_status: entry.heritageStatus,
      protection_level: entry.protectionLevel,
      location: entry.latitude && entry.longitude
        ? { lat: entry.latitude, lon: entry.longitude }
        : null,
      heat_score: entry.heatScore,
      approval_rate: entry.approvalRate,
      view_count: entry.viewCount,
      cover_image_url: entry.coverImageUrl,
      author_id: entry.authorId,
      author_nickname: entry.author?.nickname,
      published_at: entry.publishedAt,
      created_at: entry.createdAt,
    };
  }
}
```

## 前端组件设计

### 地图视图组件

```typescript
// components/visualization/MapView.tsx
import { MapContainer, TileLayer, GeoJSON, Marker, Popup } from 'react-leaflet';

interface MapViewProps {
  entries?: Entry[];
  onEntryClick?: (entry: Entry) => void;
}

export const MapView: React.FC<MapViewProps> = ({ entries, onEntryClick }) => {
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [markers, setMarkers] = useState<Entry[]>([]);

  // 加载省份 GeoJSON
  const [chinaGeoJson, setChinaGeoJson] = useState(null);

  useEffect(() => {
    fetch('/data/china-provinces.json')
      .then(res => res.json())
      .then(setChinaGeoJson);
  }, []);

  // 省份样式（根据条目数量着色）
  const getProvinceStyle = (feature: any) => {
    const count = getProvinceEntryCount(feature.properties.name);
    return {
      fillColor: getHeatColor(count),
      weight: 1,
      opacity: 1,
      color: '#fff',
      fillOpacity: 0.7,
    };
  };

  return (
    <MapContainer
      center={[35.86, 104.19]}
      zoom={4}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap'
      />
      
      {chinaGeoJson && (
        <GeoJSON
          data={chinaGeoJson}
          style={getProvinceStyle}
          onEachFeature={(feature, layer) => {
            layer.on('click', () => {
              setSelectedProvince(feature.properties.name);
            });
          }}
        />
      )}

      {markers.map((entry) => (
        <Marker
          key={entry.id}
          position={[entry.latitude, entry.longitude]}
        >
          <Popup>
            <EntryPopupCard entry={entry} onClick={onEntryClick} />
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};
```

### 节气日历组件

```typescript
// components/visualization/SolarTermCalendar.tsx
interface SolarTermCalendarProps {
  onTermSelect?: (termId: number) => void;
}

export const SolarTermCalendar: React.FC<SolarTermCalendarProps> = ({
  onTermSelect,
}) => {
  const { t } = useTranslation();
  const [terms, setTerms] = useState<SolarTerm[]>([]);
  const [currentTerm, setCurrentTerm] = useState<SolarTerm | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<number | null>(null);
  const [termStats, setTermStats] = useState<Record<number, number>>({});

  useEffect(() => {
    loadSolarTerms();
    loadCurrentTerm();
    loadTermStats();
  }, []);

  const handleTermClick = (termId: number) => {
    setSelectedTerm(termId);
    onTermSelect?.(termId);
  };

  return (
    <div className="solar-term-calendar">
      {/* 圆形轮盘布局 */}
      <div className="term-wheel">
        {terms.map((term, index) => {
          const angle = (index * 15) - 90; // 每个节气15度
          const isActive = currentTerm?.id === term.id;
          const isSelected = selectedTerm === term.id;
          
          return (
            <div
              key={term.id}
              className={`term-item ${isActive ? 'active' : ''} ${isSelected ? 'selected' : ''}`}
              style={{
                transform: `rotate(${angle}deg) translateX(150px) rotate(-${angle}deg)`,
              }}
              onClick={() => handleTermClick(term.id)}
            >
              <span className="term-name">{term.name}</span>
              <span className="term-count">{termStats[term.id] || 0}</span>
            </div>
          );
        })}
        
        {/* 中心显示当前节气 */}
        <div className="term-center">
          <div className="current-term">{currentTerm?.name}</div>
          <div className="next-term">
            {t('solarTerm.nextIn', { days: daysUntilNext })}
          </div>
        </div>
      </div>
    </div>
  );
};
```

## 参考文档

- #[[file:docs/API接口文档.md]]
- #[[file:docs/UI设计规范.md]]
- #[[file:docs/技术架构设计.md]]
