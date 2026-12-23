// Where the finished site is: the folder "wiki" three levels up, or wherever SITE says. SITE=/some/folder/ node build.mjs
import fs from 'node:fs';
const near = new URL('../../../wiki/', import.meta.url).pathname;
export const SITE = process.env.SITE || (fs.existsSync(near + 'style.css') ? near : '/home/user/personal-website/options/wiki/');
