<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class DependanceComposant extends Model
{
    use HasFactory;
    protected $fillable = [
        'composant_id', 'type_dependance', 'environnement', 
        'bibliotheque', 'version', 'objectif', 'license'
    ];
    public function composants()
    {
        return $this->belongsTo(Composant::class);
    }
}
