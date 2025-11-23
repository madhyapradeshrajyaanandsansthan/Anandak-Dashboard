'use client';

import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';
import { useState, useEffect } from 'react';

// Madhya Pradesh Districts GeoJSON from GitHub (raw URL)
const geoUrl = "https://raw.githubusercontent.com/datta07/INDIAN-SHAPEFILES/f78e5cf244dc343119024dcb780dcbffaed068df/STATES/MADHYA%20PRADESH/MADHYA%20PRADESH_DISTRICTS.geojson";

interface DistrictData {
  district: string;
  count: number;
}

interface MPDistrictMapProps {
  data: DistrictData[];
}

export default function MPDistrictMap({ data }: MPDistrictMapProps) {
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
    console.log('Loading MP districts GeoJSON from:', geoUrl);
    fetch(geoUrl)
      .then(response => {
        console.log('MP GeoJSON fetch response:', response.status, response.statusText);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        console.log('MP GeoJSON loaded successfully, features:', data?.features?.length || 0);
        setGeoData(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading MP districts GeoJSON:', error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    console.log('MPDistrictMap data prop updated:', {
      dataLength: data?.length || 0,
      sample: data?.slice(0, 3)
    });
  }, [data]);

  const maxCount = Math.max(...(data && data.length > 0 ? data.map(d => d.count) : [0]), 1);
  
  const colorScale = scaleLinear<string>()
    .domain([0, maxCount / 2, maxCount])
    .range(['#FFE4CC', '#FF8C00', '#CC5500']);

  const getDistrictData = (districtName: string) => {
    if (!data || data.length === 0) return null;
    
    const normalizedDistrictName = districtName.toLowerCase().trim().replace(/\s+/g, '').replace(/[.-]/g, '');
    
    return data.find(d => {
      const normalizedDataDistrict = d.district.toLowerCase().trim().replace(/\s+/g, '').replace(/[.-]/g, '');
      
      return normalizedDistrictName === normalizedDataDistrict ||
             normalizedDistrictName.includes(normalizedDataDistrict) ||
             normalizedDataDistrict.includes(normalizedDistrictName);
    });
  };

  const getDistrictColor = (districtName: string) => {
    if (!districtName) return '#F5F5F5';
    
    const districtData = getDistrictData(districtName);
    
    if (districtData && districtData.count > 0) {
      const color = colorScale(districtData.count);
      console.log(`MP District: ${districtName} -> Count: ${districtData.count} -> Color: ${color}`);
      return color;
    }
    return '#F5F5F5';
  };

  const handleMouseEnter = (geo: any, event: React.MouseEvent) => {
    const districtName = geo.properties.dtname || geo.properties.district || geo.properties.DISTRICT || geo.properties.name || 'Unknown';
    const districtData = getDistrictData(districtName);
    
    const count = districtData ? districtData.count : 0;
    const tooltipContent = `${districtName}\nSubmissions: ${count}`;
    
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
        <span className="ml-3 text-gray-600">Loading MP district map...</span>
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
    <div className="relative w-full" style={{ minHeight: '600px' }}>
      <div className="w-full flex items-center justify-center bg-white">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            center: [78.5, 23.5],
            scale: 3800
          }}
          height={600}
          width={800}
          style={{ width: '100%', height: 'auto', maxHeight: '600px', backgroundColor: 'transparent' }}
        >
          <Geographies geography={geoData}>
            {({ geographies }) =>
                geographies.map((geo) => {
                  const districtName = geo.properties.dtname || geo.properties.district || geo.properties.DISTRICT || geo.properties.name || '';
                  
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={getDistrictColor(districtName)}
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
