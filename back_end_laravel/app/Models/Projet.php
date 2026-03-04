<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\ChefDeProjet;
use App\Models\Composant;
use App\Models\TypeApplication;
use App\Models\TypeAcces;
use App\Models\MembreEquipe;
class Projet extends Model
{
    use HasFactory;
    protected $fillable = ['libelle_projet', 'description_projet', 'groupe_gitlab', 'chef_de_projet_id'];
    public function chefDeProjet()
    {
        return $this->belongsTo(ChefDeProjet::class);
    }

    public function composants()
    {
        return $this->belongsToMany(Composant::class,'composant_projet');
    }

    public function typesApplications()
    {
        return $this->belongsToMany(
            TypeApplication::class,'projet_type_application', 'projet_id','types_application_id'    
        );
    }
    public function typesAcces()
    {
        return $this->belongsToMany(TypeAcces::class, 'projet_type_acces','projet_id','types_acces_id' );
    }

    public function membresEquipe()
    {
        return $this->belongsToMany(MembreEquipe::class, 'membre_equipe_projet');
    }
}
