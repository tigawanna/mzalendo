import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "@api/db/schema/index";

export function neonDrizzle(dburl:string){
    return drizzle(dburl, {
        logger: true,
        schema,
    });
}
