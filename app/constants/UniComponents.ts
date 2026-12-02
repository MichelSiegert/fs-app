import { ChristmasEventComponent } from "../components/ChristmasEventComponent";
import { AltklausurenComponent } from "../pages/AltklausurenComponent";
import { HelfendenComponent } from "../pages/HelfendenComponent";
import { WAComponent } from "../pages/WAComponent";


export const UNI_ITEMS = [
  { id: 'klausuren', name: 'Altklausuren', component: AltklausurenComponent },
  { id: 'helfen', name: 'helfen', component: HelfendenComponent },
  { id: 'wa', name: 'WhatsApp', component: WAComponent },
  { id:'cec', name:"CEC", component: ChristmasEventComponent } 

];
