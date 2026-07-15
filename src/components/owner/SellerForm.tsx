"use client";

import { FieldGroup, Input, Select } from "@/components/ui/Field";
import { SaveButton } from "@/components/ui/SaveButton";
import { createSellerAction } from "@/lib/actions/seller-actions";

export function SellerForm() {
  return (
    <form action={createSellerAction} className="flex flex-col gap-4">
      <FieldGroup label="Логин" htmlFor="username">
        <Input id="username" name="username" autoComplete="off" required />
      </FieldGroup>
      <FieldGroup label="Пароль" htmlFor="password" hint="минимум 4 символа">
        <Input
          id="password"
          name="password"
          type="text"
          autoComplete="off"
          minLength={4}
          required
        />
      </FieldGroup>
      <FieldGroup label="Роль" htmlFor="role">
        <Select id="role" name="role" defaultValue="SELLER">
          <option value="SELLER">Продавец</option>
          <option value="OWNER">Владелец</option>
        </Select>
      </FieldGroup>
      <div className="mt-2 flex justify-end">
        <SaveButton>Добавить аккаунт</SaveButton>
      </div>
    </form>
  );
}
