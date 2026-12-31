import { articles } from '../lib/content';

export const GET = async () => Response.json((await articles()).map((a) => a.lines.filter(Boolean)));
