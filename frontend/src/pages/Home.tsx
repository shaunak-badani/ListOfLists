import Mean from '../model-cards/mean'
import { Card } from "@/components/ui/card"
import "../css/home.scss";

function Home() {
    return (
        <div>
          <Card className="mainCard">
            <Mean />
          </Card>
        </div>
    );
  }
  
  export default Home;