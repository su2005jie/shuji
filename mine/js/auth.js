/* ===========================
   鉴权模块 - GeoIP锁定 + 设备指纹 + 一次性解锁
   =========================== */

const Auth = (() => {

  const STORAGE_KEY = 'sx_claimed';
  const GEO_API = 'http://ip-api.com/json/?fields=status,message,country,region,regionName,city';
  const GEO_TIMEOUT = 5000;

  let geoInfo = null;
  let deviceFingerprint = null;
  let geoChecked = false;
  let isGuangdong = false;

  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) + h) + str.charCodeAt(i);
      h = h & h;
    }
    return 'fp_' + Math.abs(h).toString(36);
  }

  function getFingerprint() {
    if (deviceFingerprint) return deviceFingerprint;

    const components = [
      navigator.userAgent,
      screen.width + 'x' + screen.height + 'x' + screen.colorDepth,
      navigator.hardwareConcurrency || 'unknown',
      navigator.deviceMemory || 'unknown',
      navigator.platform || 'unknown',
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      navigator.language,
      navigator.maxTouchPoints || 0,
    ];

    const raw = components.join('|');
    deviceFingerprint = hash(raw);
    return deviceFingerprint;
  }

  function getGeoInfo() {
    return new Promise((resolve, reject) => {
      if (geoChecked) {
        resolve({ isGuangdong, geoInfo });
        return;
      }

      if (CONFIG._forceGD) {
        geoChecked = true;
        isGuangdong = true;
        geoInfo = {
          region: 'GD',
          regionName: 'Guangdong',
          city: 'Shenzhen',
          country: 'China',
        };
        resolve({ isGuangdong: true, geoInfo });
        return;
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => {
        controller.abort();
        resolve({ isGuangdong: false, geoInfo: null, error: 'timeout' });
      }, GEO_TIMEOUT);

      fetch(GEO_API, { signal: controller.signal })
        .then(res => res.json())
        .then(data => {
          clearTimeout(timeout);
          geoChecked = true;

          if (data.status === 'success') {
            geoInfo = {
              region: data.region || '',
              regionName: data.regionName || '',
              city: data.city || '',
              country: data.country || '',
            };

            const isGD =
              (data.region || '').toUpperCase() === 'GD' ||
              (data.regionName || '').includes('广东') ||
              (data.regionName || '').includes('Guangdong');

            isGuangdong = isGD;
            resolve({ isGuangdong: isGD, geoInfo });
          } else {
            resolve({ isGuangdong: false, geoInfo: null, error: data.message || 'api_error' });
          }
        })
        .catch(err => {
          clearTimeout(timeout);
          geoChecked = true;
          resolve({ isGuangdong: false, geoInfo: null, error: err.message || 'network_error' });
        });
    });
  }

  function getClaimedData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function isClaimed() {
    const data = getClaimedData();
    if (!data) return false;
    if (!data.fingerprint) return false;
    return true;
  }

  function isCurrentDevice() {
    const data = getClaimedData();
    if (!data || !data.fingerprint) return false;
    const currentFp = getFingerprint();
    return data.fingerprint === currentFp;
  }

  function claimSite() {
    const data = {
      fingerprint: getFingerprint(),
      claimedAt: new Date().toISOString(),
      geoInfo: geoInfo,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearClaim() {
    localStorage.removeItem(STORAGE_KEY);
    geoChecked = false;
    isGuangdong = false;
  }

  function getClaimedGeo() {
    const data = getClaimedData();
    if (data && data.geoInfo) {
      return data.geoInfo.city
        ? `${data.geoInfo.city}`
        : data.geoInfo.regionName || '广东';
    }
    return '广东某地';
  }

  return {
    getFingerprint,
    getGeoInfo,
    isClaimed,
    isCurrentDevice,
    claimSite,
    clearClaim,
    getClaimedGeo,
  };
})();