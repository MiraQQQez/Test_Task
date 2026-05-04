declare global {
  namespace Express {
    // Расширяем стандартный Express Request, чтобы после authenticate был доступен req.user.
    interface Request {
      user?: {
        id: string;
        role: "admin" | "user";
      };
    }
  }
}

export {};
