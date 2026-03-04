<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Models\{
    Projet, ChefDeProjet, TypeApplication, TypeAcces,
    Composant, DetailComposant, Stack, Language,
    Framework, IdeUtilise, DependanceComposant, MembreEquipe
};

class ProjectController extends Controller
{
    public function getFormData()
    {
        return response()->json([
            'chefs' => ChefDeProjet::all(),
            'types' => TypeApplication::all(),
            'acces' => TypeAcces::all(),
            'ides' => IdeUtilise::all(),
            'stacks' => Stack::all(),
            'languages' => Language::all(),
            'frameworks' => Framework::all()
        ]);
    }

    public function store(Request $request)
    {
        Log::info('Données reçues:', $request->all());
        
        DB::beginTransaction();

        try {
            // Validation de base
            $validated = $this->validateProjectData($request);
            
            // Création du projet
            $projet = Projet::create($this->prepareProjectData($validated, $request));
            
            // Gestion des relations
            $this->processRelationships($request, $projet);

            DB::commit();

            return response()->json([
                'message' => 'Projet créé avec succès',
                'id' => $projet->id
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Erreur création projet', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'error' => 'Erreur lors de la création du projet',
                'details' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    private function validateProjectData(Request $request)
    {
        return $request->validate([
            'libelle_projet' => 'required|string|max:255',
            'description_projet' => 'required|string',
            'groupe_gitlab' => 'required|string',
            'architecture_technique' => 'nullable|string',
            'chef_de_projet_id' => 'nullable|exists:chef_de_projets,id',
            'new_chef' => 'nullable|array',
            'new_chef.libelle' => 'nullable|string',
            'new_chef.matricule' => 'nullable|string',
            'type_applications' => 'sometimes|array',
            'type_acces' => 'sometimes|array',
            'composants' => 'sometimes|array',
            'equipe_projet' => 'sometimes|array'
        ]);
    }

    private function prepareProjectData(array $validated, Request $request)
    {
        return [
            'libelle_projet' => $validated['libelle_projet'],
            'description_projet' => $validated['description_projet'],
            'groupe_gitlab' => $validated['groupe_gitlab'],
            'architecture_technique' => $validated['architecture_technique'] ?? null,
            'chef_de_projet_id' => $this->resolveChefDeProjet($request)
        ];
    }

    private function resolveChefDeProjet(Request $request)
    {
        if ($request->filled('new_chef.libelle')) {
            $chef = ChefDeProjet::create([
                'libelle_chef' => $request->new_chef['libelle'],
                'matricule_chef' => $request->new_chef['matricule']
            ]);
            return $chef->id;
        }

        return $request->chef_de_projet_id;
    }

    private function processRelationships(Request $request, Projet $projet)
    {
        $this->handleTypeApplications($request, $projet);
        $this->handleTypeAcces($request, $projet);
        $this->handleComposants($request, $projet);
        $this->handleEquipeProjet($request, $projet);
    }

    private function handleTypeApplications(Request $request, Projet $projet)
    {
        if (!$request->filled('type_applications')) return;

        $typeIds = [];
        foreach ($request->type_applications as $type) {
            if (is_array($type) && isset($type['libelle'])) {
                $typeModel = TypeApplication::firstOrCreate(['libelle' => $type['libelle']]);
                $typeIds[] = $typeModel->id;
            }
        }

        $projet->typesApplications()->sync($typeIds);
    }

    private function handleTypeAcces(Request $request, Projet $projet)
    {
        if (!$request->filled('type_acces')) return;

        $accesIds = [];
        foreach ($request->type_acces as $accesId) {
            $acces = TypeAcces::find($accesId);
            if ($acces) {
                $accesIds[] = $acces->id;
            }
        }

        $projet->typesAcces()->sync($accesIds);
    }

    private function handleComposants(Request $request, Projet $projet)
    {
        if (!$request->filled('composants')) return;

        foreach ($request->composants as $composantData) {
            $this->processSingleComponent($composantData, $projet);
        }
    }

    private function processSingleComponent(array $data, Projet $projet)
    {
        $validator = Validator::make($data, [
            'libelle_composant' => 'required|string|max:255',
            'chemin_gitlab' => 'required|string|max:255',
            'ide_utilise_id' => 'nullable|exists:ide_utilises,id',
            'new_ide' => 'nullable|array',
            'new_ide.libelle' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            throw new \Exception("Validation du composant échouée: " . json_encode($validator->errors()));
        }

        // Gérer l'IDE
        $ideId = $data['ide_utilise_id'] ?? null;
        if (isset($data['new_ide']['libelle'])) {
            $ide = IdeUtilise::firstOrCreate(['libelle_ide' => $data['new_ide']['libelle']]);
            $ideId = $ide->id;
            }

        $composant = Composant::create([
            'libelle_composant' => $data['libelle_composant'],
            'ide_utilise_id' => $ideId
        ]);

        // Détails du composant
        $composant->detailsComposants()->create([
            'sous_projet' => $data['sous_projet'] ?? null,
            'projet_gitlab' => $data['projet_gitlab'] ?? null,
            'chemin_gitlab' => $data['chemin_gitlab'],
            'chemin_sonar' => $data['chemin_sonar'] ?? null,
            'chemin_workspace' => $data['chemin_workspace'] ?? null,
            'namespace' => $data['namespace'] ?? null
        ]);

        // Attacher le composant au projet
        $projet->composants()->attach($composant->id);

        // Gérer les relations du composant
        $this->handleStacks($data, $composant);
        $this->handleLanguages($data, $composant);
        $this->handleFrameworks($data, $composant);
        $this->handleDependances($data, $composant);
    }

    private function handleStacks(array $data, Composant $composant)
    {
        if (!isset($data['stacks']) || !is_array($data['stacks'])) return;

        $stackIds = [];
        foreach ($data['stacks'] as $stack) {
            if (is_array($stack) && isset($stack['libelle'])) {
                $stackModel = Stack::firstOrCreate(['libelle' => $stack['libelle']]);
                $stackIds[] = $stackModel->id;
            }
        }

        $composant->stackTechnologies()->sync($stackIds);
    }

    private function handleLanguages(array $data, Composant $composant)
    {
        if (!isset($data['languages']) || !is_array($data['languages'])) return;

        $languageIds = [];
        foreach ($data['languages'] as $language) {
            if (is_array($language) && isset($language['libelle'])) {
                $languageModel = Language::firstOrCreate(['libelle' => $language['libelle']]);
                $languageIds[] = $languageModel->id;
            }
        }

        $composant->languages()->sync($languageIds);
    }

    private function handleFrameworks(array $data, Composant $composant)
    {
        if (!isset($data['frameworks']) || !is_array($data['frameworks'])) return;

        $frameworkIds = [];
        foreach ($data['frameworks'] as $framework) {
            if (is_array($framework) && isset($framework['libelle'])) {
                $frameworkModel = Framework::firstOrCreate(['libelle' => $framework['libelle']]);
                $frameworkIds[] = $frameworkModel->id;
            }
        }

        $composant->frameworks()->sync($frameworkIds);
    }

    private function handleDependances(array $data, Composant $composant)
    {
        if (!isset($data['dependances']) || !is_array($data['dependances'])) return;

        foreach ($data['dependances'] as $dependance) {
            $composant->dependancesComposants()->create([
                'type_dependance' => $dependance['type'] ?? null,
                'environnement' => $dependance['environment'] ?? null,
                'bibliotheque' => $dependance['bibliotheque'] ?? null,
                'version' => $dependance['version'] ?? null,
                'objectif' => $dependance['objectif'] ?? null,
                'license' => $dependance['license'] ?? null
            ]);
        }
    }

    private function handleEquipeProjet(Request $request, Projet $projet)
    {
        if (!$request->filled('equipe_projet')) return;

        foreach ($request->equipe_projet as $membre) {
            $projet->membresEquipe()->create([
                'libelle_membre' => $membre['nom'] ?? 'Non spécifié',
                'type_membre' => $membre['type'] ?? 'interne',
                'role_membre' => $membre['role'] ?? 'Membre',
                'matricule_membre' => 'N/A',
                'acceptemergerequestmain' => in_array('merge_stage', $membre['privileges'] ?? []),
                'acceptemergerequestdev' => in_array('merge_dev', $membre['privileges'] ?? []),
                'pushducodedanslabranchedev' => in_array('push_dev', $membre['privileges'] ?? [])
            ]);
        }
    }
}