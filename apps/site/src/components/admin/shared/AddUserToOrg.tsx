import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";

interface AddUserToOrgProps {
  orgIds?: string[];
}

export function AddUserToOrg(_props: AddUserToOrgProps) {
  return (
    <Dialog>
      <DialogTrigger>
        <Plus />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add this user to Kitchen</DialogTitle>
          <DialogDescription>
            This action will add the user to the selected organization(s).
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
