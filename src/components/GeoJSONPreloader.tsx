'use client';

import { useEffect } from 'react';

// Preload large GeoJSON files in the background
const GEOJSON_URLS = [
  'https://raw.githubusercontent.com/datta07/INDIAN-SHAPEFILES/f78e5cf244dc343119024dcb780dcbffaed068df/INDIA/INDIA_DISTRICTS.geojson',
  'https://raw.githubusercontent.com/datta07/INDIAN-SHAPEFILES/f78e5cf244dc343119024dcb780dcbffaed068df/STATES/MADHYA%20PRADESH/MADHYA%20PRADESH_DISTRICTS.geojson'
];

export default function GeoJSONPreloader() {
  useEffect(() => {
    // Start preloading GeoJSON files after component mounts
    const preloadTimeout = setTimeout(() => {
      GEOJSON_URLS.forEach(url => {
        fetch(url)
          .then(response => response.json())
          .then(data => {
            console.log(`Preloaded GeoJSON: ${url.split('/').pop()}`);
            // Store in browser cache via fetch
          })
          .catch(error => {
            console.warn(`Failed to preload GeoJSON: ${url}`, error);
          });
      });
    }, 2000); // Start preloading after 2 seconds

    return () => clearTimeout(preloadTimeout);
  }, []);

  return null; // This component doesn't render anything
}
