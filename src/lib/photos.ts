/**
 * Photos for the «name inside the collar» service: «فيصل» embroidered on the inner collar band.
 * COLLAR_NAME_PHOTO is the whole collar (home page); COLLAR_NAME_DETAIL is a square crop on the name
 * (the details step). When a photo changes, give it a new file name: the image optimiser caches by address.
 */
export const COLLAR_NAME_PHOTO = { src: "/img/collar-faisal.jpg", width: 1536, height: 2752 } as const;
export const COLLAR_NAME_DETAIL = { src: "/img/collar-faisal-detail.jpg", width: 600, height: 600 } as const;
