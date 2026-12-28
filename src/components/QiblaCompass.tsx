import React, { useState, useEffect } from 'react';
import { calculateQiblaDirection, calculateKaabaDistance, CITIES_LIST, CityOption } from '../services/prayerService';
import { Compass, Navigation, MapPin, Sparkles, RotateCw, AlertTriangle } from 'lucide-react';

export const QiblaCompass: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState<CityOption>(CITIES_LIST[0]);
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: CITIES_LIST[0].lat,
    lng: CITIES_LIST[0].lng,
  });
  const [useGPS, setUseGPS] = useState(false);

  // Compass heading from DeviceOrientation (0 = North)
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [hasCompassSensor, setHasCompassSensor] = useState<boolean>(false);
  const [sensorPermissionNeeded, setSensorPermissionNeeded] = useState<boolean>(false);

  // Calculated Qibla direction (degrees from North clockwise)
  const qiblaAngle = calculateQiblaDirection(coords.lat, coords.lng);
  const distanceKm = calculateKaabaDistance(coords.lat, coords.lng);

  // Request GPS
  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
          setUseGPS(true);
        },
        (err) => console.warn('Geo error', err),
        { enableHighAccuracy: true }
      );
    }
  };

  // Device orientation listener
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      // webkitCompassHeading is available on iOS Safari
      let heading: number | null = null;
      if ('webkitCompassHeading' in e && typeof (e as any).webkitCompassHeading === 'number') {
        heading = (e as any).webkitCompassHeading;
      } else if (e.alpha !== null) {
        // Android fallback (alpha is compass rotation with 360-alpha)
        heading = 360 - e.alpha;
      }

      if (heading !== null) {
        setDeviceHeading(Math.round(heading));
        setHasCompassSensor(true);
      }
    };

    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      // Check iOS 13+ permission
      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        setSensorPermissionNeeded(true);
      } else {
        window.addEventListener('deviceorientation', handleOrientation, true);
      }
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  const handleRequestSensorPermission = async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const res = await (DeviceOrientationEvent as any).requestPermission();
        if (res === 'granted') {
          setSensorPermissionNeeded(false);
          window.addEventListener('deviceorientation', (e) => {
            let heading: number | null = null;
            if ('webkitCompassHeading' in e && typeof (e as any).webkitCompassHeading === 'number') {
              heading = (e as any).webkitCompassHeading;
            } else if (e.alpha !== null) {
              heading = 360 - e.alpha;
            }
            if (heading !== null) {
              setDeviceHeading(Math.round(heading));
              setHasCompassSensor(true);
            }
          }, true);
        }
      } catch (err) {
        console.warn('Compass sensor permission error:', err);
      }
    }
  };

  // Compass needle rotation relative to phone's current heading
  // If sensor is active: needle rotates so it points directly to Qibla
  // If sensor is not active: we show fixed compass with North at top and Qibla indicator
  const needleRotation = hasCompassSensor ? (qiblaAngle - deviceHeading) : qiblaAngle;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-20 space-y-8">
      
      <div className="text-center max-w-lg mx-auto">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 mb-2">
          بوصلة مكة المكرمة
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-cairo">
          تحديد اتجاه القِبلة المشرفة
        </h2>
        <p className="text-xs text-stone-500 mt-1">
          وجه جهازك للأعلى لمعرفة زاوية القبلة بدقة نحو الكعبة المشرفة
        </p>
      </div>

      {/* COMPASS VISUAL STAGE */}
      <div className="flex flex-col items-center justify-center">
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-gradient-to-b from-[#faf8f4] to-[#ede8df] dark:from-stone-900 dark:to-stone-950 border-8 border-stone-200 dark:border-stone-800 shadow-2xl flex items-center justify-center select-none">
          
          {/* Compass Dial Degree Ring */}
          <div
            className="absolute inset-4 rounded-full border border-stone-300/80 dark:border-stone-700/80 transition-transform duration-200"
            style={{ transform: hasCompassSensor ? `rotate(${-deviceHeading}deg)` : 'none' }}
          >
            {/* Cardinal Points */}
            <span className="absolute top-2 left-1/2 -translate-x-1/2 font-bold text-xs text-red-600">N</span>
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 font-bold text-xs text-stone-500">S</span>
            <span className="absolute right-2 top-1/2 -translate-y-1/2 font-bold text-xs text-stone-500">E</span>
            <span className="absolute left-2 top-1/2 -translate-y-1/2 font-bold text-xs text-stone-500">W</span>

            {/* Minor Ticks */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <div
                key={deg}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-stone-400/60 origin-[50%_136px] sm:origin-[50%_152px]"
                style={{ transform: `rotate(${deg}deg)` }}
              />
            ))}
          </div>

          {/* Qibla Needle Pointing to Kaaba */}
          <div
            className="absolute w-full h-full flex flex-col items-center justify-center transition-transform duration-300 ease-out pointer-events-none"
            style={{ transform: `rotate(${needleRotation}deg)` }}
          >
            {/* Needle Head with Kaaba Icon */}
            <div className="flex flex-col items-center -translate-y-16 sm:-translate-y-18">
              <div className="w-9 h-9 rounded-xl bg-stone-900 text-amber-300 flex items-center justify-center shadow-lg border-2 border-amber-400 animate-bounce">
                <span className="text-xs font-bold font-quran">كعبة</span>
              </div>
              <div className="w-1.5 h-14 bg-gradient-to-t from-emerald-600 to-amber-400 rounded-full shadow-md" />
            </div>

            {/* Pivot Center */}
            <div className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center shadow-md border-2 border-white dark:border-stone-800 z-10">
              <div className="w-2 h-2 rounded-full bg-amber-300" />
            </div>

            {/* Needle Tail */}
            <div className="w-1.5 h-12 bg-stone-300 dark:bg-stone-700 rounded-full translate-y-3" />
          </div>

          {/* Center Info Overlay */}
          <div className="absolute bottom-6 text-center">
            <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
              {qiblaAngle}° من الشمال
            </span>
          </div>
        </div>

        {/* Distance and Location Details */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-md">
          <div className="p-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
            <div className="text-[11px] text-stone-500 mb-1">زاوية القبلة</div>
            <div className="text-base font-bold font-mono text-emerald-700 dark:text-emerald-400">
              {qiblaAngle}°
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
            <div className="text-[11px] text-stone-500 mb-1">المسافة لمكة المكرمة</div>
            <div className="text-base font-bold font-mono text-stone-900 dark:text-stone-100">
              {distanceKm.toLocaleString()} كم
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center">
            <div className="text-[11px] text-stone-500 mb-1">حساس البوصلة</div>
            <div className="text-xs font-bold text-stone-700 dark:text-stone-300">
              {hasCompassSensor ? 'نشط ومباشر' : 'توجيه يدوي / افتراضي'}
            </div>
          </div>
        </div>

        {/* Sensor activation on iOS */}
        {sensorPermissionNeeded && (
          <button
            onClick={handleRequestSensorPermission}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition"
          >
            تفعيل حساس البوصلة التلقائي (لأجهزة iPhone)
          </button>
        )}
      </div>

      {/* City Switcher */}
      <div className="max-w-md mx-auto bg-white dark:bg-stone-900 p-5 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-stone-700 dark:text-stone-300">تغيير المدينة:</span>
          <button
            onClick={handleGetLocation}
            className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400 font-semibold"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>موقعي الحالي (GPS)</span>
          </button>
        </div>

        <select
          value={selectedCity.name}
          onChange={(e) => {
            const found = CITIES_LIST.find(c => c.name === e.target.value);
            if (found) {
              setSelectedCity(found);
              setCoords({ lat: found.lat, lng: found.lng });
              setUseGPS(false);
            }
          }}
          className="w-full p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs font-semibold text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700 outline-none cursor-pointer"
        >
          {CITIES_LIST.map((city) => (
            <option key={city.name} value={city.name}>
              {city.name} - {city.country}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
