// File này không chạy trong thư mục skill. cache.mjs chép nó vào <cache>/deps/<hash>/, cạnh node_modules/,
// rồi import bản chép. Node tìm thư viện từ vị trí bản chép nên ra đúng node_modules/ trong cache.

import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export { Defuddle } from 'defuddle/node';
export { parseHTML } from 'linkedom';

const require = createRequire(import.meta.url);
// buildFrontmatter là hàm CLI defuddle dùng cho --frontmatter. Package không export nó nên lấy theo đường
// dẫn file. Version defuddle được ghim trong package.json để đường dẫn này không đổi.
export const { buildFrontmatter } = require('./node_modules/defuddle/dist/frontmatter.js');
// Bundle defuddle cho trình duyệt; fetch-page.mjs nhét nguyên file này vào tab Chrome.
export const defuddleBundlePath = fileURLToPath(new URL('./node_modules/defuddle/dist/index.full.js', import.meta.url));
