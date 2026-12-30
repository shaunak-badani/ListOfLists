import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, PencilIcon, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import BackdropWithSpinner from "@/components/ui/backdropwithspinner";
import { Card, CardContent } from "@/components/ui/card";
import backendClient from "@/backendClient";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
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
    const [newTitle, setNewTitle] = useState("");
    const [newDescription, setNewDescription] = useState("");

    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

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

    const handleAddList = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const newList: List = (await backendClient.post("/master-lists", {
                title: newTitle,
                description: newDescription
            })).data;
            setLists(prevLists => [...prevLists, newList]);
            setNewTitle("");
            setNewDescription("");
            setAdding(false);
        }
        catch (err) {
            console.log("Error :", err);
        }
        finally {
            setLoading(false);
        }
    }

    const handleUpdateList = async (id: number, title: string, description: string) => {
        setLoading(true);
        try {
            const updatedList: List = (await backendClient.put(`/master-lists/${id}`, {
                title,
                description
            })).data;
            setLists(prevLists => prevLists.map(l => l.id === id ? updatedList : l));
        }
        catch (err) {
            console.log("Error :", err);
        }
        finally {
            setLoading(false);
        }
    }

    const handleDeleteList = async (id: number) => {
        setLoading(true);
        try {
            await backendClient.delete(`/master-lists/${id}`);
            setLists(prevLists => prevLists.filter(l => l.id !== id));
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
                <form onSubmit={handleAddList} className="flex w-full flex-col gap-4">
                    <ItemContent>
                        <Input
                            type="text"
                            className="mb-4"
                            placeholder="Title"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                        />
                        <ItemDescription>
                            <Textarea
                                placeholder="Description"
                                value={newDescription}
                                onChange={(e) => setNewDescription(e.target.value)}
                            />
                        </ItemDescription>
                    </ItemContent>
                    <Button type="submit" className="bg-green-500">
                        <Check />
                    </Button>
                </form>
            </Item>
        );
    }

    return (
        <>
            <div>
                {lists.map(list => (
                    <TaskItem
                        key={list.id}
                        list={list}
                        onUpdate={handleUpdateList}
                        onDelete={setConfirmDeleteId}
                    />
                ))}
                {newListItem}
            </div>
            <Button className="rounded-2xl m-8 sm:m-8" onClick={() => setAdding(true)}>
                <Plus />
            </Button>
            {isLoading && <BackdropWithSpinner />}
            {confirmDeleteId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <Card className="max-w-md p-6 bg-black shadow-xl">
                        <CardContent className="text-white">
                            <h2 className="text-2xl font-bold mb-4">Delete list?</h2>
                            <p>This action cannot be undone.</p>
                        </CardContent>
                        <div className="flex gap-2 mt-4 justify-center">
                            <Button
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-sm bg-white text-black hover:bg-white hover:underline"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => {
                                    handleDeleteList(confirmDeleteId);
                                    setConfirmDeleteId(null);
                                }}
                                className="text-sm bg-red-600 text-white hover:bg-red-700"
                            >
                                Delete
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </>
    )
};

const TaskItem = ({ list, onUpdate, onDelete } : {
    list : List;
    onUpdate : (id: number, title: string, description: string) => void;
    onDelete : (id: number) => void;
}) => {
    const [isEditing, setEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(list.title);
    const [editDescription, setEditDescription] = useState(list.description);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdate(list.id, editTitle, editDescription);
        setEditing(false);
    }

    if (isEditing) {
        return (
            <Item className="taskWrapper border-gray-400 flex-col content-center" variant="outline" size="default">
                <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
                    <ItemContent>
                        <Input
                            type="text"
                            className="mb-4"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                        />
                        <ItemDescription>
                            <Textarea
                                value={editDescription}
                                onChange={(e) => setEditDescription(e.target.value)}
                            />
                        </ItemDescription>
                    </ItemContent>
                    <Button type="submit" className="bg-green-500">
                        <Check />
                    </Button>
                </form>
            </Item>
        )
    }

    return (
        <Item className="taskWrapper border-gray-400 flex-row content-start" variant="outline" size="default">
            <ItemContent>
                <Link to={`/item/${list.id}`}>
                    <ItemTitle className="hover:underline">{list.title}</ItemTitle>
                </Link>
                <ItemDescription className="text-start">{list.description}</ItemDescription>
            </ItemContent>
            <ItemActions className="flex flex-row">
                <Button className="actionButton actionButtonEdit" onClick={() => setEditing(true)}>
                    <PencilIcon />
                </Button>
                <Button className="actionButton actionButtonDelete" onClick={() => onDelete(list.id)}>
                    <Trash2 />
                </Button>
            </ItemActions>
        </Item>
    )
}


export default Mean;