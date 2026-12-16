import 'dotenv/config';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URI;
const nomeDb = process.env.NOME_DB;

let client;

export async function getDb(){
    if(!client){
        client = new MongoClient(uri);
        await client.connect();
    }
    return client.db(nomeDb);
}

export async function closeDb() {
    if(client){
        await client.close();
        client = undefined;
    }
}


export async function inserirTrends(termo, posicao) {
   const db = await getDb();
   const colecao = db.collection('trends_ml')
   const resultado = await colecao.insertOne({
        data: new Date().toISOString().slice(0,10),
        termo,
        posicao
   });
   return resultado;
}

