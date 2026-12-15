export const rupiah = (n: number | null) => (n === null ? "" : `Rp${n.toLocaleString("id-ID")}`);
