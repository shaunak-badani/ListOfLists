import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import BackdropWithSpinner from "@/components/ui/backdropwithspinner";
import backendClient from "@/backendClient";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import "../css/task.scss"

interface Task {
  id: number;
  title: string;
  description: string;
}

const Mean = () => {

    const [isLoading, setLoading] = useState(false);
    const [query, setQuery] = useState("");
    const [response, setResponse] = useState("");

    const presetValues = [
        "What is the weather in New york today?",
        "What is 2 + 2?"
    ]

    // load items with data later
    const tasks: Task[] = [{
        id: 0,
        title: "Some task 1",
        description: "Some task description"
    }];

    const handlePromptInput = async(query: string) => {
        setLoading(true);
        try {
            const response = await backendClient.get("/mean", {
                params: {
                    query: query
                }
            })
            setResponse(response.data.message);
        }
        catch (err) {
            console.log("Error :", err);
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <>
            <div className="my-6">    
                {tasks.map(task => <TaskItem task={task} />)}
            </div>
            <Button className="rounded-2xl m-8 sm:m-8" onClick={() => handlePromptInput(query)}>
                <Plus />
            </Button>
            {response.length > 0 && <p>{response}</p>}
            {isLoading && <BackdropWithSpinner />}
        </>
    )
};

const TaskItem = ({ task } : { task : Task }) => {
    return (
        <Item className="border-gray-400 flex-col content-start" variant="outline" size="default">
            <ItemContent className="taskWrapper">
                <Link to="/item/0">
                    <ItemTitle className="hover:underline">{task.title}</ItemTitle>
                </Link>
                <ItemDescription>{task.description}</ItemDescription>
            </ItemContent>
        </Item> 
    )
}


export default Mean;