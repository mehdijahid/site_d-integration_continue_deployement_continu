<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Models\Projet;
class ChefDeProjet extends Model
{
    use HasFactory;
    protected $fillable = [
        'libelle_chef', 
        'matricule_chef'
    ];
    protected $table = 'chef_de_projets';

    public function projets()
    {
        return $this->hasMany(Projet::class);
    }
}
