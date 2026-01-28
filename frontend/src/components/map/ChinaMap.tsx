import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';

interface ChinaMapProps {
  data: Record<string, number>;
  selectedProvince: string | null;
  onProvinceClick: (code: string, name: string) => void;
  maxValue: number;
}

export default function ChinaMap({ data, selectedProvince, onProvinceClick, maxValue }: ChinaMapProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  console.log('ChinaMap component rendered, loading:', loading, 'mapLoaded:', mapLoaded);

  // 加载中国地图数据
  useEffect(() => {
    const loadMap = async () => {
      try {
        setLoading(true);
        console.log('开始加载中国地图数据...');
        
        const response = await fetch(
          'https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json'
        );
        console.log('地图数据响应状态:', response.status);
        
        if (!response.ok) {
          throw new Error('Failed to load map data');
        }
        
        const geoJson = await response.json();
        console.log('地图数据加载成功，特征数量:', geoJson.features?.length);
        
        echarts.registerMap('china', geoJson);
        setMapLoaded(true);
        setError(null);
      } catch (err) {
        console.error('Failed to load China map:', err);
        setError('地图数据加载失败，请刷新重试');
      } finally {
        setLoading(false);
      }
    };

    loadMap();
  }, []);

  // 初始化图表
  useEffect(() => {
    if (!chartRef.current || !mapLoaded) {
      console.log('图表初始化条件不满足:', { chartRef: !!chartRef.current, mapLoaded });
      return;
    }

    console.log('开始初始化 ECharts 图表...');

    // 初始化图表
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
      console.log('ECharts 实例创建成功');
    }

    // 准备数据
    const mapData = Object.entries(data).map(([name, value]) => ({ name, value }));
    console.log('地图数据:', mapData.slice(0, 5));

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          const value = params.value || 0;
          return `<b>${params.name}</b><br/>民俗条目: ${value} 条`;
        },
      },
      visualMap: {
        min: 0,
        max: maxValue || 100,
        left: 'left',
        bottom: 'bottom',
        text: ['多', '少'],
        inRange: {
          color: ['#FFF0F0', '#FFCCD2', '#FF99A5', '#E85A71', '#C41E3A'],
        },
        calculable: true,
      },
      series: [
        {
          name: '民俗分布',
          type: 'map',
          map: 'china',
          roam: true,
          label: {
            show: true,
            fontSize: 10,
          },
          emphasis: {
            label: { show: true, fontSize: 12 },
            itemStyle: { areaColor: '#FFD700' },
          },
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 1,
          },
          data: mapData,
        },
      ],
    };

    chartInstance.current.setOption(option);
    console.log('ECharts 配置已设置');

    // 点击事件
    chartInstance.current.off('click');
    chartInstance.current.on('click', (params: any) => {
      if (params.componentType === 'series') {
        onProvinceClick(params.name, params.name);
      }
    });

    // 响应式
    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, maxValue, onProvinceClick, mapLoaded]);

  // 清理
  useEffect(() => {
    return () => {
      chartInstance.current?.dispose();
    };
  }, []);

  if (loading) {
    return (
      <div style={{
        width: '100%',
        height: '450px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
        borderRadius: '12px',
      }}>
        <div style={{ marginBottom: '12px' }}>⏳</div>
        <span>加载地图数据中...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        width: '100%',
        height: '450px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5f5f5',
        borderRadius: '12px',
      }}>
        <div style={{ marginBottom: '12px' }}>❌</div>
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div 
      ref={chartRef} 
      style={{ 
        width: '100%', 
        height: '450px',
        background: '#fafafa',
        borderRadius: '8px',
      }} 
    />
  );
}

export const provinceNames = [
  '北京市', '天津市', '河北省', '山西省', '内蒙古自治区',
  '辽宁省', '吉林省', '黑龙江省', '上海市', '江苏省', 
  '浙江省', '安徽省', '福建省', '江西省', '山东省',
  '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', 
  '海南省', '重庆市', '四川省', '贵州省', '云南省', 
  '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区', 
  '新疆维吾尔自治区', '台湾省', '香港特别行政区', '澳门特别行政区'
];

export const provinceCodeMap = Object.fromEntries(
  provinceNames.map(name => [name, name])
);
