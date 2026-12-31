import { EARTH_RADIUS_KM } from "@constella/core";

const status = document.querySelector("#core-status");
if (status) status.textContent = `Core loaded. Earth radius: ${EARTH_RADIUS_KM} km`;
