import { auth } from "@clerk/nextjs/server";
import { Link2 } from "lucide-react";
import { Suspense } from "react";
import { DeleteLinkDialog } from "@/components/delete-link-dialog";
import { LinkFormDialog } from "@/components/link-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getLinksByUserId } from "@/data/links";

function LinksFallback() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your links</CardTitle>
        <CardDescription>
          Create, edit and delete your short links.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </CardContent>
    </Card>
  );
}

async function LinksCard() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Your links
          <Badge variant="secondary" aria-label={`${links.length} links in total`}>
            {links.length}
          </Badge>
        </CardTitle>
        <CardDescription>
          Create, edit and delete your short links.
        </CardDescription>
        <CardAction>
          <LinkFormDialog />
        </CardAction>
      </CardHeader>
      <CardContent>
        {links.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Link2 />
              </EmptyMedia>
              <EmptyTitle>No links yet</EmptyTitle>
              <EmptyDescription>
                Create your first short link to see it here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Short link</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {links.map((link) => (
                <TableRow key={link.id}>
                  <TableCell className="font-medium">
                    /{link.shortCode}
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <Button
                      variant="link"
                      className="h-auto max-w-full px-0"
                      nativeButton={false}
                      render={
                        <a
                          href={link.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      <span className="truncate">{link.originalUrl}</span>
                    </Button>
                  </TableCell>
                  <TableCell>
                    {link.createdAt.toLocaleDateString("en-US", {
                      dateStyle: "medium",
                    })}
                  </TableCell>
                  <TableCell>
                    {link.updatedAt.toLocaleDateString("en-US", {
                      dateStyle: "medium",
                    })}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <LinkFormDialog
                        link={{
                          id: link.id,
                          originalUrl: link.originalUrl,
                          shortCode: link.shortCode,
                        }}
                      />
                      <DeleteLinkDialog
                        id={link.id}
                        shortCode={link.shortCode}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-10">
      <Suspense fallback={<LinksFallback />}>
        <LinksCard />
      </Suspense>
    </main>
  );
}
