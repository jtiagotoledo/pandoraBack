import 'dotenv/config';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);

async function conectarDb(){
    try{
        await client.connect();
        console.log('banco de dados conectado');
        const db = client.db('pandora');
        const colecao = db.collection('itens');
        const resultado = await colecao.insertOne({
            nome:'Teste',
            criadoEM: new Date(),
        });
        console.log('Inserido na coleção com _id',resultado.insertedId);
    }finally{
        await client.close();
    }
}

conectarDb().catch(console.error);
