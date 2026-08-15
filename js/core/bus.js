/* ============================================================
   BUS — messages entre modules.
   Les modules ne s'appellent jamais directement : ils publient
   et écoutent. C'est ce qui permet d'en ajouter sans rien casser.
   ============================================================ */

const abonnes = new Map();

export const bus = {
  sur(evt, fn) {
    if (!abonnes.has(evt)) abonnes.set(evt, new Set());
    abonnes.get(evt).add(fn);
    return () => bus.stop(evt, fn);
  },
  stop(evt, fn) { abonnes.get(evt)?.delete(fn); },
  emet(evt, donnees) {
    abonnes.get(evt)?.forEach(fn => {
      try { fn(donnees); } catch (e) { console.error("[bus]", evt, e); }
    });
    abonnes.get("*")?.forEach(fn => fn({ evt, donnees }));
  }
};

/* Événements employés dans l'application :
   etat:charge      — l'état est prêt
   etat:change      — une donnée a changé (payload : { raison })
   projet:change    — la campagne active a changé
   sauvegarde:etat  — "en cours" | "enregistré" | "erreur"
   route:change     — navigation
*/
