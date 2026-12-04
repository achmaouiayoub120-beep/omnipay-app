-- Bascule de la devise de demonstration vers le dollar americain (USD / $).
UPDATE accounts SET currency = 'USD' WHERE currency = 'EUR';
