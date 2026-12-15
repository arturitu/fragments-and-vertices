// Slop: the same film, trying to look real.
import {film as base} from '../story/film.js';import {stage} from './stage.js';import {cast} from './people.js';import {sets} from './sets.js';import {load} from './load.js';import {shoot} from './camera.js';
export {DURATION,FPS,STARTS,SHOTS} from '../story/film.js';
export const film=async canvas=>{const data=await load();return base(canvas,{poses:24,stage:c=>{const S=stage(c,data),r=S.render;S.render=(cam,M)=>r(shoot(cam,S),M);return S;},cast:S=>cast(S,data),sets});};
