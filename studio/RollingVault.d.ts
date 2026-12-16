export type Point = {x:number,y:number};
export type Input = Partial<Record<'w'|'a'|'s'|'d'|'shift'|'c'|'e'|'q',boolean>>;
export type Target = 'piggy'|'gem';
export interface State {
  mode:'menu'|'play'|'bank'; phase:'scout'|'grab'|'escape'|'bank';
  player:Point & {angle:number,iframe:number,dashCd:number,stun:number};
  guards:(Point & {angle:number,slip:number,stunT:number})[];
  loot:(Point & {kind:string,value:number,weight:number,taken:boolean})[];
  quick?:boolean; won?:boolean; delivered?:boolean; tow?:Point|null; decoy:Point|null;
  run:number; banked:number; lastBank:number; credits:number; bag:number; weight:number;
  stats:{maxWeight:number,speed:number}; owned:string[]; escapeT:number; detection:number;
  route?:'intel'|'dash'|null; pickups:number; scouted:boolean;
}
export interface Heist {
  readonly state:State;
  readonly walls:(Point & {w:number,h:number})[];
  readonly van:Point;
  readonly lookouts:Point[];
  readonly gear:{id:string,name:string,cost:number,desc:string}[];
  start(quick?:boolean,first?:Target):State;
  next(gear?:string,target?:Target):boolean;
  step(seconds:number,keys?:Input):State;
}
export function createHeist(emit?:(event:'sound'|'banner'|'objective',value:string)=>void):Heist;
