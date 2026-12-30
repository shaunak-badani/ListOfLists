import useGlobalStore from "@/store/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const ErrorOverlay = () => {
  const error = useGlobalStore((state) => state.error);

  if (!error) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <Card className="max-w-md p-6 bg-black  shadow-xl">
        <CardContent className="text-white">
          <h2 className="text-2xl font-bold mb-4">Oops!</h2>
          <p>{error}</p>
        </CardContent>
        <Button
            onClick={() => useGlobalStore.getState().setError(null)}
            className="mt-4 text-sm bg-white text-black hover:bg-white hover:underline"
            >
            Dismiss
        </Button>
      </Card>
    </div>
  );
};

export default ErrorOverlay;
