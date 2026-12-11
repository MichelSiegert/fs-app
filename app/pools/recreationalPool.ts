import { DailyChessPuzzleComponent } from "../pages/ChessComponent";
import { GapminderQuizComponent, GremienQuizComponent } from "../pages/GapMinderQuizComponent";
import MinecraftComponent from "../pages/MinecraftComponent";
import BrainrotComponent from "../pages/BrainrotComponent";
import RankingComponent from "../pages/RankingComponent";
import { EventComponent } from "../pages/EventComponent";

export const RECREATIONAL_ITEMS = [
  { id: 'chess', name: 'Chess Puzzle', component: DailyChessPuzzleComponent },
  { id: 'minecraft', name: 'Minecraft', component: MinecraftComponent },
  { id: 'rot', name: 'Brainrot', component: BrainrotComponent },
  { id: 'modtierlist', name: 'rankings', component: RankingComponent},
  { id: 'questions', name: 'questionaire', component: GapminderQuizComponent,},
  { id: 'gremienquiz', name: 'Gremienquiz', component: GremienQuizComponent },
  { id: 'event', name: 'Events ', component: EventComponent },
];
