import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import backendClient from "@/backendClient";
import BackdropWithSpinner from "@/components/ui/backdropwithspinner";
import {
  Item,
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

    return (
        <>
            {list && <h6 className="pb-6 sm:pb-6 text-xl">{list.title}</h6>}
            <div>
                {listItems.map(listItem => <ListItemRow key={listItem.id} listItem={listItem} />)}
            </div>
            {isLoading && <BackdropWithSpinner />}
        </>
    )
};

const ListItemRow = ({ listItem } : { listItem : ListItem }) => {
    return (
        <Item className="taskWrapper border-gray-400 flex-col content-start" variant="outline" size="default">
            <ItemContent>
                <ItemTitle>{listItem.item}</ItemTitle>
                <ItemDescription className="text-start">{listItem.description}</ItemDescription>
            </ItemContent>
        </Item>
    )
}

export default ListItems;
