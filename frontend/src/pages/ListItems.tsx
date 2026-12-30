import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, PencilIcon, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import backendClient from "@/backendClient";
import BackdropWithSpinner from "@/components/ui/backdropwithspinner";
import { Card, CardContent } from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import "../css/task.scss";

interface List {
  id: number;
  title: string;
  description: string;
}

interface ListItem {
  id: number;
  list_id: number;
  item: string;
  description: string;
  photo: string | null;
}

const ListItems = () => {
    const { listId } = useParams<{ listId: string }>();

    const [isLoading, setLoading] = useState(false);
    const [list, setList] = useState<List | null>(null);
    const [listItems, setListItems] = useState<ListItem[]>([]);

    const [isAdding, setAdding] = useState<boolean>(false);
    const [newItem, setNewItem] = useState("");
    const [newDescription, setNewDescription] = useState("");

    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

    useEffect(() => {
        const fetchListItems = async () => {
            setLoading(true);
            try {
                const masterLists: List[] = (await backendClient.get("/master-lists")).data;
                setList(masterLists.find(l => l.id === Number(listId)) ?? null);

                const items: ListItem[] = (await backendClient.get("/list-items", {
                    params: { list_id: listId }
                })).data;
                setListItems(items);
            }
            catch (err) {
                console.log("Error :", err);
            }
            finally {
                setLoading(false);
            }
        };
        fetchListItems();
    }, [listId]);

    const handleAddListItem = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const createdItem: ListItem = (await backendClient.post("/list-items", {
                list_id: Number(listId),
                item: newItem,
                description: newDescription
            })).data;
            setListItems(prevItems => [...prevItems, createdItem]);
            setNewItem("");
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

    const handleUpdateListItem = async (id: number, item: string, description: string) => {
        setLoading(true);
        try {
            const updatedItem: ListItem = (await backendClient.put(`/list-items/${id}`, {
                item,
                description
            })).data;
            setListItems(prevItems => prevItems.map(li => li.id === id ? updatedItem : li));
        }
        catch (err) {
            console.log("Error :", err);
        }
        finally {
            setLoading(false);
        }
    }

    const handleDeleteListItem = async (id: number) => {
        setLoading(true);
        try {
            await backendClient.delete(`/list-items/${id}`);
            setListItems(prevItems => prevItems.filter(li => li.id !== id));
        }
        catch (err) {
            console.log("Error :", err);
        }
        finally {
            setLoading(false);
        }
    }

    let newListItemForm = null;

    if (isAdding) {
        newListItemForm = (
            <Item className="taskWrapper border-gray-400 flex-col content-center" variant="outline" size="default">
                <form onSubmit={handleAddListItem} className="flex w-full flex-col gap-4">
                    <ItemContent>
                        <Input
                            type="text"
                            className="mb-4"
                            placeholder="Item"
                            value={newItem}
                            onChange={(e) => setNewItem(e.target.value)}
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
            <Link to="/">
                <Button variant="outline" className="rounded-2xl mb-4">
                    <ArrowLeft />
                </Button>
            </Link>
            {list && <h6 className="text-xl">{list.title}</h6>}
            <div className="listItemsWrapper">
                <div>
                    {listItems.map(listItem => (
                    <ListItemRow
                        key={listItem.id}
                        listItem={listItem}
                        onUpdate={handleUpdateListItem}
                        onDelete={setConfirmDeleteId}
                    />
                ))}
                    {newListItemForm}
                </div>
                <Button className="rounded-2xl m-8 sm:m-8" onClick={() => setAdding(true)}>
                    <Plus />
                </Button>
            </div>
            {isLoading && <BackdropWithSpinner />}
            {confirmDeleteId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <Card className="max-w-md p-6 bg-black shadow-xl">
                        <CardContent className="text-white">
                            <h2 className="text-2xl font-bold mb-4">Delete item?</h2>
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
                                    handleDeleteListItem(confirmDeleteId);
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

const ListItemRow = ({ listItem, onUpdate, onDelete } : {
    listItem : ListItem;
    onUpdate : (id: number, item: string, description: string) => void;
    onDelete : (id: number) => void;
}) => {
    const [isEditing, setEditing] = useState(false);
    const [editItem, setEditItem] = useState(listItem.item);
    const [editDescription, setEditDescription] = useState(listItem.description);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdate(listItem.id, editItem, editDescription);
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
                            value={editItem}
                            onChange={(e) => setEditItem(e.target.value)}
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
        <Item className="taskWrapper border-gray-400 " variant="outline" size="default">
            <ItemContent className="flex-col content-start">
                <ItemTitle>{listItem.item}</ItemTitle>
                <ItemDescription className="text-start">{listItem.description}</ItemDescription>
            </ItemContent>
            <ItemActions className="flex flex-row">
                <Button className="actionButton actionButtonEdit" onClick={() => setEditing(true)}>
                    <PencilIcon />
                </Button>
                <Button className="actionButton actionButtonDelete" onClick={() => onDelete(listItem.id)}>
                    <Trash2 />
                </Button>
            </ItemActions>
        </Item>
    )
}

export default ListItems;
