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

export default function UserMenu({ avatarUrl }: { avatarUrl?: string }) {
  const router = useRouter();

  function logout() {
    // apaga o cookie de autenticação e volta pro login
    document.cookie = `access_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
    router.replace("/login");
  }

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger className="bg-none  border-none active:bg-none focus:bg-none text-black rounded-full">
          <Avatar className="cursor-pointer">
            <AvatarImage src={avatarUrl} alt="Usuário" />
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
        </MenubarTrigger>
        <MenubarContent align="end">
          <MenubarItem onClick={() => router.push("/")}>Início</MenubarItem>
          <MenubarItem onClick={() => router.push("/student-answers/me")}>Minhas respostas</MenubarItem>
          <MenubarSeparator />
          <MenubarItem onClick={logout} className="text-destructive">Sair</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}
