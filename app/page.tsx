"use client";
import React from "react";
import {HubShell} from "@/components/HubShell";
import MealDesk from "@/components/MealDesk";
export default function Page(){
const draft=React.useRef<import("@/components/MealDesk").Draft|null>(null);
return <HubShell><MealDesk draft={draft} /></HubShell>}
