<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Stack;
use App\Models\Language;
use App\Models\Framework;
use App\Models\Projet;
use App\Models\DetailComposant;
use App\Models\DependanceComposant;
class Composant extends Model
{
    use HasFactory;
    protected $fillable = ['libelle_composant', 'ide_utilise_id'];
    public function detailsComposants()
    {
        return $this->hasMany(DetailComposant::class);
    }

    public function dependancesComposants()
    {
        return $this->hasMany(DependanceComposant::class);
    }

    public function stackTechnologies()
    {
        return $this->belongsToMany(Stack::class, 'composant_stack' ,'composant_id', 'stacktechnologie_id');
    }

    public function languages()
    {
        return $this->belongsToMany(Language::class, 'composant_language');
    }

    public function frameworks()
    {
        return $this->belongsToMany(Framework::class, 'composant_framework');
    }
    public function projets()
    {
        return $this->belongsToMany(Projet::class, 'composant_projet');
    }
    public function ideUtilises()
    {
        return $this->belongsTo(IdeUtilise::class);
    }
}
