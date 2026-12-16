import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

const NavbarActionContext = createContext({
  actions: {},
  setActions: () => {},
  clearActions: () => {},
});

/**
 * Provides page-level action callbacks (e.g. "Add Book", "Check-In", "Add Recipe")
 * to an AppNavbar rendered in a parent route Layout.
 */
export const NavbarActionProvider = ({ children }) => {
  const [actions, setActionsState] = useState({});

  const setActions = useCallback((next) => {
    setActionsState(next || {});
  }, []);

  const clearActions = useCallback(() => {
    setActionsState({});
  }, []);

  return (
    <NavbarActionContext.Provider
      value={{ actions, setActions, clearActions }}
    >
      {children}
    </NavbarActionContext.Provider>
  );
};

export const useNavbarActionsContext = () => useContext(NavbarActionContext);

/**
 * Registers page-level navbar action handlers from inside a routed page.
 * Uses a ref for callbacks so inline arrow functions never cause re-render loops
 * or stale closures.
 */
export const useNavbarActions = ({
  onPrimary,
  onSecondary,
  primaryLabel,
  secondaryLabel,
}) => {
  const { setActions, clearActions } = useNavbarActionsContext();
  const handlersRef = useRef({ onPrimary, onSecondary });
  handlersRef.current = { onPrimary, onSecondary };

  const hasPrimary = Boolean(onPrimary);
  const hasSecondary = Boolean(onSecondary);

  useEffect(() => {
    setActions({
      onPrimary: hasPrimary ? () => handlersRef.current.onPrimary?.() : null,
      onSecondary: hasSecondary
        ? () => handlersRef.current.onSecondary?.()
        : null,
      primaryLabel,
      secondaryLabel,
    });

    return () => {
      clearActions();
    };
  }, [
    hasPrimary,
    hasSecondary,
    primaryLabel,
    secondaryLabel,
    setActions,
    clearActions,
  ]);
};
