'use client';

import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';
import { useState, useEffect } from 'react';

// India Districts GeoJSON from GitHub (raw URL)
const geoUrl = "https://raw.githubusercontent.com/datta07/INDIAN-SHAPEFILES/f78e5cf244dc343119024dcb780dcbffaed068df/INDIA/INDIA_DISTRICTS.geojson";

interface DistrictData {
  district: string;
  state?: string;
  count: number;
}

interface IndiaDistrictMapProps {
  data: DistrictData[];
}

export default function IndiaDistrictMap({ data }: IndiaDistrictMapProps) {
  const [tooltip, setTooltip] = useState<{ show: boolean; content: string; x: number; y: number }>({
    show: false,
    content: '',
    x: 0,
    y: 0
  });
  const [geoData, setGeoData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Preload GeoJSON data
    console.log('Loading India districts GeoJSON from:', geoUrl);
    fetch(geoUrl)
      .then(response => {
        console.log('India GeoJSON fetch response:', response.status, response.statusText);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        console.log('India GeoJSON loaded successfully, features:', data?.features?.length || 0);
        setGeoData(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading India districts GeoJSON:', error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    console.log('IndiaDistrictMap data prop updated:', {
      dataLength: data?.length || 0,
      sample: data?.slice(0, 3)
    });
  }, [data]);

  const maxCount = Math.max(...(data && data.length > 0 ? data.map(d => d.count) : [0]), 1);
  
  const colorScale = scaleLinear<string>()
    .domain([0, maxCount / 2, maxCount])
    .range(['#FFF5E6', '#FF8C00', '#CC5500']);

  const getDistrictData = (districtName: string, stateName?: string) => {
    if (!data || data.length === 0) return null;
    
    return data.find(d => {
      const normalizedDistrictName = districtName.toLowerCase().replace(/\s+/g, '').replace(/[.-]/g, '');
      const normalizedDataDistrict = d.district.toLowerCase().replace(/\s+/g, '').replace(/[.-]/g, '');
      
      // Try exact match first
      if (normalizedDistrictName === normalizedDataDistrict) return true;
      
      // Try partial match
      if (normalizedDistrictName.includes(normalizedDataDistrict) ||
          normalizedDataDistrict.includes(normalizedDistrictName)) {
        return true;
      }
      
      // If state is available, also match on state
      if (stateName && d.state) {
        const normalizedStateName = stateName.toLowerCase().replace(/\s+/g, '');
        const normalizedDataState = d.state.toLowerCase().replace(/\s+/g, '');
        if (normalizedStateName === normalizedDataState || 
            normalizedStateName.includes(normalizedDataState)) {
          return normalizedDistrictName.includes(normalizedDataDistrict) ||
                 normalizedDataDistrict.includes(normalizedDistrictName);
        }
      }
      
      return false;
    });
  };

  const getDistrictColor = (districtName: string, stateName?: string) => {
    const districtData = getDistrictData(districtName, stateName);
    
    if (districtData && districtData.count > 0) {
      return colorScale(districtData.count);
    }
    return '#F5F5F5';
  };

  const handleMouseEnter = (geo: any, event: React.MouseEvent) => {
    const districtName = geo.properties.district || geo.properties.DISTRICT || geo.properties.name || 'Unknown';
    const stateName = geo.properties.state || geo.properties.STATE || geo.properties.ST_NM || '';
    const districtData = getDistrictData(districtName, stateName);
    
    const count = districtData ? districtData.count : 0;
    const tooltipContent = `${districtName}${stateName ? `, ${stateName}` : ''}\nSubmissions: ${count}`;
    
    setTooltip({
      show: true,
      content: tooltipContent,
      x: event.clientX,
      y: event.clientY
    });
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    setTooltip(prev => ({
      ...prev,
      x: event.clientX,
      y: event.clientY
    }));
  };

  const handleMouseLeave = () => {
    setTooltip({ show: false, content: '', x: 0, y: 0 });
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        <span className="ml-3 text-gray-600">Loading India district map...</span>
      </div>
    );
  }

  if (!geoData) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-red-600">Failed to load map data</span>
      </div>
    );
  }

  return (
    <div className="relative w-full" style={{ minHeight: '700px' }}>
      <div className="w-full flex items-center justify-center bg-white">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            center: [82, 22],
            scale: 1100
          }}
          height={700}
          width={900}
          style={{ width: '100%', height: 'auto', maxHeight: '700px', backgroundColor: 'transparent' }}
        >
          <Geographies geography={geoData}>
            {({ geographies }) =>
                geographies.map((geo) => {
                  const districtName = geo.properties.district || geo.properties.DISTRICT || geo.properties.name || '';
                  const stateName = geo.properties.state || geo.properties.STATE || geo.properties.ST_NM || '';
                  
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={getDistrictColor(districtName, stateName)}
                      stroke="#FFFFFF"
                      strokeWidth={0.5}
                      onMouseEnter={(event) => handleMouseEnter(geo, event)}
                      onMouseMove={handleMouseMove}
                      onMouseLeave={handleMouseLeave}
                      style={{
                        default: { outline: 'none' },
                        hover: { 
                          fill: '#0088FE', 
                          outline: 'none',
                          transition: 'all 250ms',
                          cursor: 'pointer'
                        },
                        pressed: { outline: 'none' }
                      }}
                    />
                  );
                })
            }
          </Geographies>
        </ComposableMap>
      </div>
      
      {/* Tooltip */}
      {tooltip.show && (
        <div
          className="fixed z-50 px-3 py-2 text-sm bg-gray-900 text-white rounded shadow-lg pointer-events-none whitespace-pre-line"
          style={{
            left: `${tooltip.x + 10}px`,
            top: `${tooltip.y + 10}px`,
            transform: 'translate(0, -50%)'
          }}
        >
          {tooltip.content}
        </div>
      )}
    </div>
  );
}
