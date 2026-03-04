<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class MembreEquipe extends Model
{
    use HasFactory;

    protected $fillable = [
        'libelle_membre',
        'matricule_membre',
        'role_membre',
        'type_membre',
        'acceptemergerequestmain', 
        'acceptemergerequestdev',  
        'pushducodedanslabranchedev' 
    ];

    protected $casts = [
        'acceptemergerequestmain' => 'boolean',
        'acceptemergerequestdev' => 'boolean',
        'pushducodedanslabranchedev' => 'boolean'
    ];

    public function projets()
    {
        return $this->belongsToMany(Projet::class, 'membre_equipe_projet');
    }

    /**
     * Accesseur pour les privilèges (calculé à partir des champs existants)
     */
    public function getPrivilegesAttribute()
    {
        $privileges = [];
        
        if ($this->acceptemergerequestmain) {
            $privileges[] = 'merge_stage';
        }
        if ($this->acceptemergerequestdev) {
            $privileges[] = 'merge_dev';
        }
        if ($this->pushducodedanslabranchedev) {
            $privileges[] = 'push_dev';
        }
        
        return $privileges;
    }

    /**
     * Vérifie si un privilège spécifique est activé
     */
    public function hasPrivilege(string $privilege): bool
    {
        return in_array($privilege, $this->privileges);
    }
}