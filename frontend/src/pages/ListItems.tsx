import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Check, PencilIcon, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import backendClient from "@/backendClient";
import BackdropWithSpinner from "@/components/ui/backdropwithspinner";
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
            {list && <h6 className="text-xl">{list.title}</h6>}
            <div className="listItemsWrapper">
                <div>
                    {listItems.map(listItem => <ListItemRow key={listItem.id} listItem={listItem} />)}
                    {newListItemForm}
                </div>
                <Button className="rounded-2xl m-8 sm:m-8" onClick={() => setAdding(true)}>
                    <Plus />
                </Button>
            </div>
            {isLoading && <BackdropWithSpinner />}
        </>
    )
};

const ListItemRow = ({ listItem } : { listItem : ListItem }) => {
    return (
        <Item className="taskWrapper border-gray-400 " variant="outline" size="default">
            <ItemContent className="flex-col content-start">
                <ItemTitle>{listItem.item}</ItemTitle>
                <ItemDescription className="text-start">{listItem.description}</ItemDescription>
            </ItemContent>
            <ItemActions className="flex flex-row">
                <Button className="actionButton actionButtonEdit">
                    <PencilIcon />
                </Button>
                <Button className="actionButton actionButtonDelete">
                    <Trash2 />
                </Button>
            </ItemActions>
        </Item>
    )
}

export default ListItems;
