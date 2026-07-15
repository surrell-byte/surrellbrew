#!/bin/bash

echo "Fixing rendering -> graphics imports..."

find engine games -type f -name "*.ts" -exec sed -i '' \
's#rendering/#graphics/#g' {} +

echo "Done. Checking remaining rendering imports..."

grep -R "rendering/" -n engine games || echo "No old rendering imports found."

echo "Finished."
