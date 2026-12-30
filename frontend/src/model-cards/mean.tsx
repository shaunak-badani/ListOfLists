import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Plus } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface List {
  id: number;
  title: string;
  description: string;
}

const Mean = () => {

    const [isLoading, setLoading] = useState(false);
    const [query, setQuery] = useState("");
    const [response, setResponse] = useState("");

    const [lists, setLists] = useState<List[]>([]);

    const [isAdding, setAdding] = useState<boolean>(false);

    useEffect(() => {
        const fetchTasks = async () => {
            setLoading(true);
            try {
                const masterLists: List[] = (await backendClient.get("/master-lists")).data;
                setLists(masterLists);
            }
            catch (err) {
                console.log("Error :", err);
            }
            finally {
                setLoading(false);
            }
        };
        fetchTasks();
    }, []);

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

    let newListItem = null;

    if(isAdding)
    {
        newListItem = (
            <Item className="taskWrapper border-gray-400 flex-col content-center" variant="outline" size="default">
                <ItemContent>
                    <Input type="text" className="mb-4" placeholder="Title"/>
                    <ItemDescription><Textarea placeholder="Description"/></ItemDescription>
                </ItemContent>
                <Button type="submit" className="bg-green-500">
                    <Check />
                </Button>
            </Item> 
        );
    }

    return (
        <>
            <div>    
                {lists.map(list => <TaskItem list={list} />)}
                {newListItem}
            </div>
            <Button className="rounded-2xl m-8 sm:m-8" onClick={() => setAdding(true)}>
                <Plus />
            </Button>
            {isLoading && <BackdropWithSpinner />}
        </>
    )
};

const TaskItem = ({ list } : { list : List }) => {
    return (
        <Item className="taskWrapper border-gray-400 flex-col content-start" variant="outline" size="default">
            <ItemContent>
                <Link to={`/item/${list.id}`}>
                    <ItemTitle className="hover:underline">{list.title}</ItemTitle>
                </Link>
                <ItemDescription>{list.description}</ItemDescription>
            </ItemContent>
        </Item> 
    )
}


export default Mean;