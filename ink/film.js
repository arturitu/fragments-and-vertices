// "Fragments and Vertices" in ink: the same cuts, acting and camera, another hand.
import {film as base} from '../story/film.js';import {stage} from './stage.js';import {cast} from './people.js';
export {DURATION,FPS,STARTS,SHOTS} from '../story/film.js';
export const film=canvas=>base(canvas,{stage,cast});
