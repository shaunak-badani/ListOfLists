import Mean from '../model-cards/mean'
import { Card } from "@/components/ui/card"
import "../css/home.scss";

function Home() {
    return (
        <div>
          <h1 className="tracking-tight text-3xl">
            Super catchy tagline!
          </h1>
          <p className="description m-6 sm:m-6">
            Once upon a time, in a far-off land, there was a very lazy king who
            spent all day lounging on his throne. One day, his advisors came to him
            with a problem: the kingdom was running out of money (insert description)
          </p>
          <Card className="mainCard">
            <Mean />
          </Card>
        </div>
    );
  }
  
  export default Home;