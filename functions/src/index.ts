import {setGlobalOptions} from "firebase-functions";

setGlobalOptions({maxInstances: 10});

export {
  mapboxSearch,
  mapboxRetrieve,
  mapboxRoute,
  mapboxReverseGeocode,
} from "./mapbox.js";
