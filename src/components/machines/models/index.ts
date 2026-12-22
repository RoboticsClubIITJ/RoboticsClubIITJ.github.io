import { arm } from './arm';
import { dish } from './dish';
import { drone } from './drone';
import { lidar } from './lidar';
import { quadruped } from './quadruped';
import { swarm } from './swarm';

export const models = { arm, drone, swarm, quadruped, lidar, dish };
export type MachineName = keyof typeof models;
