import { inserirTrends, closeDb } from "./db.js";

async function main(){
    await inserirTrends('grampo');
}

main().finally(()=>closeDb());