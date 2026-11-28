export function isMobileDevice() {
    const ua = navigator.userAgent || navigator.vendor || window.opera || '';
    const userAgentMobile = /Android.+Mobile|iPhone|iPod|Windows Phone|BlackBerry|Opera Mini|IEMobile/i.test(ua);

    if (userAgentMobile) return true

    const isIpad = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;

    if (isIpad) return true;

    return window.matchMedia('(pointer: coarse)').matches;
}
