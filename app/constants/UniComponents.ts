import { AltklausurenComponent } from "../components/AltklausurenComponent";
import { ChristmasEventComponent } from "../components/ChristmasEventComponent";
import { HelfendenComponent } from "../components/HelfendenComponent";
import { LampComponent } from "../components/LampComponent";
import { WAComponent } from "../components/WAComponent";

export const UNI_ITEMS = [
  { id: 'klausuren', name: 'Altklausuren', component: AltklausurenComponent },
  { id: 'helfen', name: 'helfen', component: HelfendenComponent },
  { id: 'wa', name: 'WhatsApp', component: WAComponent },
  { id:'cec', name:"CEC", component: ChristmasEventComponent } 

];
