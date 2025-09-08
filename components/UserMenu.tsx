"use client";

import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
} from "@/components/ui/menubar";

function initials(name?: string) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] || "" : "";
  return (first + last).toUpperCase();
}

export default function UserMenu({ name, avatarUrl }: { name?: string; avatarUrl?: string }) {
  const router = useRouter();

  function logout() {
    // apaga o cookie de autenticação e volta pro login
    document.cookie = `access_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
    router.replace("/login");
  }

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger className="gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={avatarUrl} alt={name || "Usuário"} />
            <AvatarFallback>{initials(name)}</AvatarFallback>
          </Avatar>
          <span className="text-sm max-w-[160px] truncate">{name || "Conta"}</span>
        </MenubarTrigger>
        <MenubarContent align="end">
          <MenubarItem onClick={() => router.push("/")}>Início</MenubarItem>
          <MenubarSeparator />
          <MenubarItem onClick={logout} className="text-destructive">Sair</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

