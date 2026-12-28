'use client';

import CoffeeComponent from './pages/CoffeeComponent';
import { MensaComponent } from './pages/MensaComponent';
import { BusComponent } from './pages/BusComponent';
import { ROLLED_POOLS } from './pools/rolledPools';
import { DashboardComponentConfig } from './types/DashboardComponenttConfig';
import { GapminderQuizComponent } from './pages/GapMinderQuizComponent';
import BrainrotComponent from './pages/BrainrotComponent';


export const DASHBOARD_COMPONENTS: DashboardComponentConfig[] = [
    {
        id: 'uni',
        name: 'Uni',
        pool: ROLLED_POOLS.uni,
    },
    {
        id: 'recreational',
        name: 'Recreational',
        pool: ROLLED_POOLS.recreational,
    },
    {
        id: 'coffee',
        name: 'Coffee Status',
        component: CoffeeComponent,
        priorityReason: isNoCoffee,
        isVisible: isCoffeeVisible,
    },
    {
        id: 'mensa',
        name: 'Mensa Menu',
        component: MensaComponent,
        priorityReason: isMensaHours,
        isVisible: isMensaVisible,
    },
    {
        id: 'bus',
        name: 'Bus Schedule',
        component: BusComponent,
        priorityReason: busSchedule,
    }
];


let currentCoffeeCups: number | null = null;

async function  fetchCoffeeStatus() {
    try {
        const res = await fetch('https://api.fsie-kiel.de/coffee');
        const data = await res.json();
        currentCoffeeCups = typeof data.cups === 'number' ? data.cups : data; 
    } catch (err) {
        console.error('Failed to fetch coffee status in registry', err);
    }
};

if (typeof window !== 'undefined') {
    fetchCoffeeStatus();
    setInterval(fetchCoffeeStatus, 60000); 
}

export function updateCoffeeCups(cups: number){
    currentCoffeeCups = cups;
};

function isNoCoffee() {
    return currentCoffeeCups === 0;
};

function isCoffeeVisible(now: Date){
    const mins = now.getHours() * 60 + now.getMinutes();
    return mins < 14 * 60 + 30  || (currentCoffeeCups ?? 0) >  0;
};

function isMensaHours(now: Date) {
    const mins = now.getHours() * 60 + now.getMinutes();
    return mins >= 10 * 60 && mins < 12 * 60 + 45;
};

function isMensaVisible(now: Date){
    const mins = now.getHours() * 60 + now.getMinutes();
    return mins < 14 * 60 + 20 && ![0,6].includes(now.getDay());
};

function busSchedule(now: Date) {return true;}

