import { NextResponse } from "next/server";
import {loadDatabase,saveDatabase} from '@/lib/db'
import {step} from '@/lib/meal-engine'
export async function GET(){return NextResponse.json({meal:loadDatabase().meal??null})}
export async function POST(request:Request){
 try{
 const cmd=await request.json()
 const db=loadDatabase()
 const meal=step(db,cmd)
 saveDatabase(db)
 return NextResponse.json({meal})
 }catch(e){return NextResponse.json({error:String(e)},{status:400})}
}
